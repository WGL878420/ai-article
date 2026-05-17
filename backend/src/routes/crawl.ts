import Router from 'koa-router'
import { crawlWechatArticle, crawlGenericArticle, searchArticles } from '../services/crawl-service'
import { browserResolveRedirect } from '../services/browser-crawl-service'
import { generateStream } from '../services/model-adapter'
import { TextModel } from '../models/Model'
import { Article } from '../models/Article'
import * as mptext from '../services/mptext-service'

export const crawlRoutes = new Router({ prefix: '/crawl' })

// Search articles across platforms
crawlRoutes.get('/search', async (ctx) => {
  const keyword = (ctx.query.keyword as string || '').trim()
  const platform = (ctx.query.platform as string) || 'wechat'
  const page = parseInt(ctx.query.page as string) || 1
  const sort = (ctx.query.sort as string) || 'relevance'

  if (!keyword) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请输入搜索关键词' }
    return
  }

  try {
    const results = await searchArticles(keyword, platform, page, sort)
    ctx.body = { code: 200, data: results }
  } catch (err: any) {
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '搜索失败' }
  }
})

// Crawl a WeChat article by URL
crawlRoutes.post('/wechat', async (ctx) => {
  const { url } = ctx.request.body as any

  if (!url?.trim()) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供文章链接' }
    return
  }

  try {
    const article = await crawlWechatArticle(url.trim())
    ctx.body = { code: 200, data: article }
  } catch (err: any) {
    ctx.status = 400
    ctx.body = { code: 400, message: err.message || '爬取失败' }
  }
})

// Crawl a generic article
crawlRoutes.post('/article', async (ctx) => {
  const { url } = ctx.request.body as any

  if (!url?.trim()) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供文章链接' }
    return
  }

  try {
    let article
    if (url.includes('mp.weixin.qq.com')) {
      article = await crawlWechatArticle(url.trim())
    } else {
      article = await crawlGenericArticle(url.trim())
    }
    ctx.body = { code: 200, data: article }
  } catch (err: any) {
    ctx.status = 400
    ctx.body = { code: 400, message: err.message || '爬取失败' }
  }
})

// Resolve redirect URL (e.g. Sogou WeChat links -> real mp.weixin.qq.com URL)
crawlRoutes.post('/resolve-url', async (ctx) => {
  const { url } = ctx.request.body as any
  if (!url?.trim()) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供链接' }
    return
  }
  try {
    const resolved = await browserResolveRedirect(url.trim())
    ctx.body = { code: 200, data: { original: url.trim(), resolved } }
  } catch (err: any) {
    ctx.body = { code: 200, data: { original: url.trim(), resolved: url.trim() } }
  }
})

// Generate topic suggestions based on crawled article
crawlRoutes.post('/topics', async (ctx) => {
  const { model_id, original_markdown, original_title } = ctx.request.body as any

  if (!original_markdown?.trim()) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供原文内容' }
    return
  }

  let model: TextModel | null = null
  if (model_id) model = await TextModel.findByPk(model_id)
  if (!model) model = await TextModel.findOne({ where: { status: 'enabled' } })
  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的模型' }
    return
  }

  const systemPrompt = `你是一位资深的公众号选题策划专家。根据用户提供的参考文章，生成10个不同角度的仿写选题。

要求：
1. 每个选题必须与原文主题相关，但角度各不相同
2. 选题要有吸引力、有话题性
3. 涵盖不同切入角度：深度分析、对比评测、经验分享、趋势展望、问题探讨、实用指南等
4. 选题标题控制在 15-30 字
5. 每个选题附带一句话说明（20字以内）

严格按以下 JSON 格式输出，不要输出其他内容：
[
  {"title": "选题标题", "angle": "一句话说明切入角度"},
  ...
]`

  const userPrompt = `参考文章标题：${original_title || '无标题'}\n\n参考文章内容：\n${original_markdown.slice(0, 3000)}`

  try {
    let fullResult = ''
    for await (const chunk of generateStream({ model, systemPrompt, userPrompt, temperature: 0.9 })) {
      fullResult += chunk
    }

    // Extract JSON array from response
    const jsonMatch = fullResult.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const topics = JSON.parse(jsonMatch[0])
      ctx.body = { code: 200, data: topics }
    } else {
      ctx.status = 500
      ctx.body = { code: 500, message: '选题生成格式异常，请重试' }
    }
  } catch (err: any) {
    console.error('[Crawl/Topics] Error:', err)
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '选题生成失败' }
  }
})

// Rewrite (仿写) an article based on crawled content — SSE streaming
crawlRoutes.post('/rewrite', async (ctx) => {
  const { model_id, original_markdown, original_title, rewrite_mode, custom_instruction, selected_topic } = ctx.request.body as any

  if (!original_markdown?.trim()) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供原文内容' }
    return
  }

  let model: TextModel | null = null
  if (model_id) {
    model = await TextModel.findByPk(model_id)
  }
  if (!model) {
    model = await TextModel.findOne({ where: { status: 'enabled' } })
  }
  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的模型，请先在模型管理中添加模型' }
    return
  }

  const modePrompts: Record<string, string> = {
    restructure: `你是一位资深公众号作者。请基于以下参考文章，用完全不同的结构和表达方式重新写一篇同主题文章。

要求：
1. **结构重组**：不要照搬原文结构，设计全新的文章框架
2. **表达创新**：用你自己的语言风格，不能有任何原文的句子
3. **信息保留**：保留原文的核心观点和关键信息
4. **风格自然**：像一个真实的人在写博客/公众号，有个人感悟和见解
5. **格式**：使用 Markdown 格式，包含标题、小标题、段落
6. 不要提及"参考文章"或"原文"等字眼`,

    style_mimic: `你是一位写作模仿大师。请仔细分析以下文章的写作风格（包括用词习惯、句式节奏、段落结构、情感表达等），然后围绕同一主题，用相似的风格写一篇全新文章。

要求：
1. **风格一致**：模仿原文的写作风格和语气
2. **内容全新**：不能直接复制任何句子，要用新的角度和例子
3. **结构合理**：可以参考但不要完全照搬原文结构
4. **自然流畅**：读起来像同一个作者写的另一篇文章
5. **格式**：使用 Markdown 格式
6. 不要提及"模仿"或"原文"等字眼`,

    expand: `你是一位深度内容创作者。请基于以下文章，围绕同一主题写一篇更深入、更详细的文章。

要求：
1. **深度扩展**：在原文基础上增加更多分析、案例和见解
2. **信息增量**：补充原文没有提到的相关知识点
3. **独立成文**：文章要能独立阅读，不依赖原文
4. **原创表达**：用全新的语言，不照搬原文句子
5. **格式**：使用 Markdown 格式，结构清晰
6. 字数应比原文多 50% 以上`,

    summary: `你是一位高效的内容编辑。请基于以下文章，提炼核心内容，写一篇精简版文章。

要求：
1. **精炼概括**：提取原文最核心的观点和信息
2. **重新组织**：用更紧凑的结构呈现
3. **语言精练**：每句话都要有信息量，去除冗余
4. **原创表达**：用自己的语言重新表述，不照搬原文
5. **格式**：使用 Markdown 格式
6. 字数控制在原文的 40%-60%`,
  }

  const mode = rewrite_mode || 'restructure'
  const systemPrompt = modePrompts[mode] || modePrompts.restructure

  let userPrompt = `${original_title ? `原文标题：${original_title}\n\n` : ''}参考文章内容：\n\n${original_markdown}`
  if (selected_topic?.trim()) {
    userPrompt += `\n\n请围绕这个选题来写：${selected_topic}`
  }
  if (custom_instruction?.trim()) {
    userPrompt += `\n\n用户额外要求：${custom_instruction}`
  }

  ctx.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  })
  ctx.status = 200

  let fullContent = ''

  try {
    for await (const chunk of generateStream({ model, systemPrompt, userPrompt, temperature: 0.8 })) {
      fullContent += chunk
      ctx.res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`)
    }

    // Auto-save as draft
    let articleId: number | null = null
    if (fullContent.trim()) {
      const newTitle = fullContent.match(/^#\s+(.+)$/m)?.[1] || original_title || '仿写文章'
      const article = await Article.create({
        title: newTitle,
        content: fullContent,
        model_id: model.id,
        status: 'draft',
      })
      articleId = article.id
    }

    ctx.res.write(`data: ${JSON.stringify({ type: 'done', article_id: articleId })}\n\n`)
  } catch (err: any) {
    console.error('[Crawl/Rewrite] Error:', err)
    ctx.res.write(`data: ${JSON.stringify({ type: 'error', error: err.message || '仿写失败' })}\n\n`)
  } finally {
    ctx.res.end()
  }
})

// ── mptext.top API（公众号搜索 + 文章列表 + 文章下载） ──

crawlRoutes.get('/mptext/status', async (ctx) => {
  const key = mptext.getAuthKey()
  if (!key) {
    ctx.body = { code: 200, data: { configured: false } }
    return
  }
  const result = await mptext.validateAuthKey()
  ctx.body = { code: 200, data: { configured: true, valid: result.valid, message: result.message } }
})

crawlRoutes.post('/mptext/auth-key', async (ctx) => {
  const { authKey } = (ctx.request as any).body || {}
  if (!authKey || typeof authKey !== 'string') {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供 API 密钥' }
    return
  }

  const result = await mptext.validateAuthKey(authKey.trim())
  if (result.valid) {
    ctx.body = { code: 200, data: { valid: true } }
  } else {
    ctx.status = 400
    ctx.body = { code: 400, message: result.message || '密钥无效' }
  }
})

crawlRoutes.get('/mptext/accounts', async (ctx) => {
  const keyword = (ctx.query.keyword as string || '').trim()
  if (!keyword) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请输入公众号名称' }
    return
  }

  try {
    const result = await mptext.searchAccounts(keyword)
    ctx.body = { code: 200, data: result }
  } catch (err: any) {
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '搜索失败' }
  }
})

crawlRoutes.get('/mptext/articles', async (ctx) => {
  const fakeid = (ctx.query.fakeid as string || '').trim()
  const begin = parseInt(ctx.query.begin as string) || 0
  const size = parseInt(ctx.query.size as string) || 20
  const keyword = (ctx.query.keyword as string) || ''

  if (!fakeid) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供公众号 ID' }
    return
  }

  try {
    const result = await mptext.getArticleList(fakeid, begin, size, keyword)
    ctx.body = { code: 200, data: result }
  } catch (err: any) {
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '获取文章列表失败' }
  }
})

crawlRoutes.get('/mptext/download', async (ctx) => {
  const url = (ctx.query.url as string || '').trim()
  const format = (ctx.query.format as string || 'html') as 'html' | 'markdown' | 'text' | 'json'

  if (!url) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供文章 URL' }
    return
  }

  try {
    const content = await mptext.downloadArticle(url, format)
    ctx.body = { code: 200, data: { content, format } }
  } catch (err: any) {
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '下载文章失败' }
  }
})
