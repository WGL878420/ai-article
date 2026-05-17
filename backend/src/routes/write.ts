import Router from 'koa-router'
import { TextModel } from '../models/Model'
import { Article } from '../models/Article'
import { Skill } from '../models/Skill'
import { generateArticle, generateSeo, processContentInjections } from '../services/write-service'
import { generateCompletion, generateStream } from '../services/model-adapter'
import { CodeInjection } from '../models/CodeInjection'
import fs from 'fs'
import path from 'path'

export const writeRoutes = new Router({ prefix: '/write' })

// Helper: get model (by id or first enabled)
async function getModel(modelId: number | null | undefined): Promise<TextModel | null> {
  if (modelId) {
    const m = await TextModel.findByPk(modelId)
    if (m && m.status === 'enabled') return m
  }
  return TextModel.findOne({ where: { status: 'enabled' } })
}

// AI article generation - SSE streaming
writeRoutes.post('/generate', async (ctx) => {
  const { model_id, topic, article_type_id, style_id, outline, writing_intent, enhanced_materials, save_as_article, skill_ids, injection_ids } = ctx.request.body as any

  const model = await getModel(model_id)
  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的模型，请先在模型管理中添加模型' }
    return
  }

  // Load active skills by ids
  let skillAugments = ''
  if (skill_ids?.length) {
    const skills = await Skill.findAll({ where: { id: skill_ids, is_active: true } })
    skillAugments = skills.map(s => s.prompt_augment).join('\n')
  }

  // Load selected injections for content processing after generation
  let selectedInjectionIds: number[] | undefined
  if (injection_ids?.length) {
    selectedInjectionIds = injection_ids
  }

  ctx.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })
  ctx.status = 200

  let fullContent = ''
  let articleId: number | null = null

  try {
    for await (const chunk of generateArticle(model, {
      topic,
      articleTypeId: article_type_id,
      styleId: style_id,
      outline,
      writingIntent: writing_intent,
      enhancedMaterials: enhanced_materials,
      skillAugments,
      injectionIds: selectedInjectionIds,
    })) {
      fullContent += chunk.content
      ctx.res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk.content })}\n\n`)
    }

    // Process content injections after generation
    const processed = await processContentInjections(fullContent, selectedInjectionIds)
    fullContent = processed.content

    if (save_as_article !== false && fullContent) {
      const title = topic || '未命名文章'
      const article = await Article.create({
        title,
        content: fullContent,
        model_id: model.id,
        style_id: style_id || null,
        article_type: article_type_id ? String(article_type_id) : null,
        status: 'draft',
      })
      articleId = article.id
    }

    ctx.res.write(`data: ${JSON.stringify({ type: 'done', article_id: articleId })}\n\n`)
  } catch (err: any) {
    console.error('[Write] Generation error:', err)
    ctx.res.write(`data: ${JSON.stringify({ type: 'error', error: err.message || '生成失败' })}\n\n`)
  } finally {
    ctx.res.end()
  }
})

// AI generate outline - now streaming with thinking
writeRoutes.post('/outline', async (ctx) => {
  const { model_id, topic, article_type_id } = ctx.request.body as any

  const model = await getModel(model_id)
  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的模型，请先在模型管理中添加模型。支持 Claude、GPT-4o、DeepSeek 等。' }
    return
  }

  // Stream outline generation to show AI thinking
  ctx.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })
  ctx.status = 200
  ctx.res.write(`data: ${JSON.stringify({ type: 'thinking', message: `正在使用 ${model.name} (${model.provider}) 生成大纲...` })}\n\n`)

  try {
    const articleType = article_type_id
      ? await (await import('../models/ArticleType')).ArticleType.findByPk(article_type_id)
      : null

    let systemPrompt = '你是一位专业的内容策划，擅长设计文章结构和大纲。请用 Markdown 格式输出，包含层级标题。'
    if (articleType?.structure_template) {
      systemPrompt += `\n参考结构：${articleType.structure_template}`
    }

    const userPrompt = `为以下主题设计详细文章大纲：\n\n${topic}\n\n请直接输出大纲，不要额外的解释文字。`

    // Use streaming to show thinking
    let fullOutline = ''
    for await (const chunk of (await import('../services/model-adapter')).generateStream({
      model,
      systemPrompt,
      userPrompt,
    })) {
      fullOutline += chunk
      ctx.res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`)
    }

    ctx.res.write(`data: ${JSON.stringify({ type: 'done', outline: fullOutline })}\n\n`)
  } catch (err: any) {
    console.error('[Outline] Error:', err)
    ctx.res.write(`data: ${JSON.stringify({ type: 'error', error: err.message || '生成失败' })}\n\n`)
  } finally {
    ctx.res.end()
  }
})

// SEO optimization
writeRoutes.post('/seo', async (ctx) => {
  const { model_id, content, title } = ctx.request.body as any

  const model = await getModel(model_id)
  if (!model) { ctx.status = 400; ctx.body = { code: 400, message: '没有可用的模型' }; return }

  const seoData = await generateSeo(model, title, content)
  ctx.body = { code: 200, data: seoData }
})

// ==================== Humanize (去AI味) ====================

const GENRE_LABELS: Record<string, string> = {
  blog: '公众号/自媒体',
  academic: '学术论文',
  news: '新闻稿/通讯',
  business: '商业报告',
  social: '社交/朋友圈',
  tech: '技术文档',
  creative: '品牌文案',
}

function loadPromptFile(name: string): string {
  const filePath = path.join(__dirname, '../../prompts', name)
  try { return fs.readFileSync(filePath, 'utf-8') } catch { return '' }
}

writeRoutes.post('/humanize', async (ctx) => {
  const { model_id, text, genre, dry_run, style_sample } = ctx.request.body as any

  if (!text?.trim()) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供需要去AI味的文本' }
    return
  }

  const model = await getModel(model_id)
  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的模型' }
    return
  }

  const quAiWeiPrompt = loadPromptFile('qu-ai-wei.md')
  const humanizerPrompt = loadPromptFile('humanizer-zh.md')

  const genreLabel = genre ? (GENRE_LABELS[genre] || genre) : '公众号/自媒体'
  const systemPrompt = `${quAiWeiPrompt}\n\n---\n\n以下是补充的人性化参考：\n${humanizerPrompt}`

  let userPrompt = ''
  if (dry_run) {
    userPrompt = `请对以下文本进行AI味诊断（只做诊断不改写）：\n\n1) 找出高频出现的AI特征词\n2) 指出句式重复和逻辑堆叠的问题\n3) 评估情感温度\n4) 给出 0-100 的"含AI量"评分\n5) 给出门检判断\n\n语体：${genreLabel}\n\n待诊断文本：\n${text}`
  } else {
    userPrompt = `请按照规则对以下文本进行去AI味改写。\n\n语体：${genreLabel}\n${style_sample ? `\n风格参考（用户自己的写作风格样本）：\n${style_sample}\n` : ''}\n要求：\n- 严格按冲突仲裁顺序执行\n- 不编造事实\n- 保留原意与关键信息\n- 输出第一行必须直接是改写后的正文，禁止任何开场白/说明/客套话\n- 正文结束后用 <!-- ARTICLE_END --> 分隔，再附打磨报告\n\n待改写文本：\n${text}`
  }

  ctx.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })
  ctx.status = 200

  try {
    for await (const chunk of generateStream({ model, systemPrompt, userPrompt, temperature: 0.6 })) {
      ctx.res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`)
    }
    ctx.res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`)
  } catch (err: any) {
    console.error('[Humanize] Error:', err)
    ctx.res.write(`data: ${JSON.stringify({ type: 'error', error: err.message || '处理失败' })}\n\n`)
  } finally {
    ctx.res.end()
  }
})

// ==================== Polish (维度化润色) ====================

const DIMENSION_PROMPTS: Record<string, string> = {
  tone_formal: '将文本语气调整为更正式、专业的风格，适合商务或学术场景。',
  tone_casual: '将文本语气调整为更轻松、口语化的风格，适合社交媒体或博客。',
  emotion_warm: '为文本注入温暖、亲近的情感色彩，让读者感受到关怀。',
  emotion_sharp: '让文本更锐利、有观点、有态度，避免中庸和面面俱到。',
  structure_compact: '压缩文本结构，去除冗余，让表达更简洁有力。',
  structure_expand: '适当展开论述，增加过渡和细节，让论证更充分。',
  rhythm_varied: '优化句子节奏，长短句交替，让阅读体验有起伏。',
  detail_concrete: '将抽象描述替换为具体的数据、案例或场景描写。',
  audience_expert: '调整为面向专业人士的表达，可以使用行业术语。',
  audience_general: '调整为面向普通读者的表达，通俗易懂，避免术语。',
}

writeRoutes.post('/polish', async (ctx) => {
  const { model_id, text, dimensions, custom_instruction } = ctx.request.body as any

  if (!text?.trim()) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供需要润色的文本' }
    return
  }

  const model = await getModel(model_id)
  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的模型' }
    return
  }

  const selectedDimensions = (dimensions || []) as string[]
  const dimensionInstructions = selectedDimensions
    .map(d => DIMENSION_PROMPTS[d])
    .filter(Boolean)
    .join('\n')

  const systemPrompt = `你是一位资深中文写作编辑，擅长根据不同维度对文本进行润色和改写。

核心原则：
1. 不编造事实，所有改写基于原文信息
2. 保留原文的核心观点和关键数据
3. 改写后附带简短的修改说明（3-5条）

${dimensionInstructions ? `润色维度要求：\n${dimensionInstructions}` : ''}
${custom_instruction ? `\n用户自定义指令：\n${custom_instruction}` : ''}`

  const userPrompt = `请按照上述要求润色以下文本。先输出润色后的全文，然后在末尾用 "---" 分隔，列出主要修改点。\n\n原文：\n${text}`

  ctx.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })
  ctx.status = 200

  try {
    for await (const chunk of generateStream({ model, systemPrompt, userPrompt, temperature: 0.7 })) {
      ctx.res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`)
    }
    ctx.res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`)
  } catch (err: any) {
    console.error('[Polish] Error:', err)
    ctx.res.write(`data: ${JSON.stringify({ type: 'error', error: err.message || '润色失败' })}\n\n`)
  } finally {
    ctx.res.end()
  }
})
