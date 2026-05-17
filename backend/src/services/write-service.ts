import { generateStream, generateCompletion, type GenParams } from './model-adapter'
import { TextModel } from '../models/Model'
import { ArticleType } from '../models/ArticleType'
import { WritingStyle } from '../models/WritingStyle'
import { TokenLog } from '../models/TokenLog'
import { CodeInjection } from '../models/CodeInjection'
import { resolveSingleModule } from './pipeline-executor'

interface WriteContext {
  topic: string
  articleTypeId?: number
  styleId?: number
  outline?: string
  writingIntent?: string
  enhancedMaterials?: string[]
  skillAugments?: string
  injectionIds?: number[]
}

export async function* generateArticle(
  model: TextModel,
  ctx: WriteContext,
): AsyncGenerator<{ content: string; tokens?: number }> {
  let systemPrompt = `你是一位有10年经验的中文科技内容创作者，擅长把复杂的技术问题讲得清晰、生动、有人情味。

写作原则：
- 像写给你的同行看——尊重读者智商，不装腔作势，不降智科普
- 用事实和具体案例说话，不要堆砌形容词和空洞的修饰
- 长短句交错，段落有呼吸感，避免每段都是"首先...其次...最后..."的模板结构
- 敢于表达观点和立场，不要一味"一方面...另一方面..."的骑墙文风
- 中文表达要地道，避免翻译腔和英文直译句式

禁忌：
- 禁止使用"在当今时代""随着...的发展""众所周知""总而言之""综上所述"等AI套话
- 禁止用"首先...其次...再次...最后"机械罗列
- 禁止每个段落都以"此外""另外""值得一提的是"开头
- 禁止在文章结尾做空洞的升华和口号式总结

坏→好示例（请学习这种改写方式）：
❌ "在当今数字化浪潮席卷全球的背景下，AI技术正在深刻地改变着软件开发的方方面面，其影响之深远，不可否认。"
✅ "去年我还是手动写单元测试的，今年 AI 帮我写了 80%。剩下的 20% 我改了改。就是这样一点一点渗透进来的。"

❌ "首先，我们需要了解大语言模型的基本原理。其次，探讨其在代码生成领域的应用。最后，分析它给开发者带来的机遇与挑战。"
✅ "大语言模型到底怎么工作的？其实不用读论文。你把它想象成一个超级补全引擎——给它开头，它猜下文。只不过这个"下文"恰好是代码而已。"

❌ "总而言之，Rust 以其卓越的内存安全机制和出色的并发性能，正在重新定义系统编程的范式，相信在不久的将来，它将成为更多开发者的首选语言。"
✅ "我用了两年 Rust，最直观的感受是：编译过了，线上就不太会崩。这种安全感是 C++ 十几年没给过我的。当然前提是你能过编译——那确实需要点时间。"`
  const style = ctx.styleId ? await WritingStyle.findByPk(ctx.styleId) : null
  const articleType = ctx.articleTypeId ? await ArticleType.findByPk(ctx.articleTypeId) : null

  if (style?.prompt_template) systemPrompt += `\n写作风格：${style.prompt_template}`
  if (articleType?.writing_prompt) systemPrompt += `\n文章类型要求：${articleType.writing_prompt}`

  // Inject active prompt-type injections
  const promptInjections = await CodeInjection.findAll({
    where: {
      injection_type: 'prompt',
      is_active: true,
      ...(ctx.injectionIds?.length ? { id: ctx.injectionIds } : {}),
    },
    order: [['sort_order', 'ASC']],
  })
  if (promptInjections.length) {
    systemPrompt += '\n\n' + promptInjections.map(p => p.code).join('\n\n')
  }

  if (ctx.skillAugments) systemPrompt += `\n\n${ctx.skillAugments}`

  let userPrompt = `请根据以下信息写一篇文章：\n主题：${ctx.topic}`
  if (ctx.outline) userPrompt += `\n大纲：\n${ctx.outline}`
  if (ctx.writingIntent) userPrompt += `\n写作意图：${ctx.writingIntent}`
  if (ctx.enhancedMaterials?.length) {
    userPrompt += `\n参考资料：\n${ctx.enhancedMaterials.join('\n')}`
  }
  userPrompt += '\n请直接输出文章正文，使用 Markdown 格式。'

  const params: GenParams = { model, systemPrompt, userPrompt }

  let totalContent = ''
  for await (const chunk of generateStream(params)) {
    totalContent += chunk
    yield { content: chunk }
  }
}

export async function generateOutline(
  model: TextModel,
  topic: string,
  articleTypeId?: number,
): Promise<string> {
  const articleType = articleTypeId ? await ArticleType.findByPk(articleTypeId) : null
  const prompt: GenParams = {
    model,
    systemPrompt: '你是一位专业的内容策划，擅长设计文章结构和大纲。',
    userPrompt: `请为以下主题设计一个详细的文章大纲：\n\n主题：${topic}`,
  }

  if (articleType) {
    prompt.systemPrompt += `\n${articleType.structure_template ? `参考结构：${articleType.structure_template}` : ''}`
  }

  prompt.userPrompt += '\n\n请用 Markdown 格式输出大纲，包含一级标题和二级标题。'

  return generateCompletion(prompt)
}

export async function generateSeo(
  model: TextModel,
  title: string,
  content: string,
): Promise<{ seo_title: string; summary: string; tags: string[]; read_time: number }> {
  const prompt: GenParams = {
    model,
    systemPrompt: '你是一位 SEO 优化专家。请根据文章内容输出 JSON 格式的 SEO 优化结果。',
    userPrompt: `请为以下文章生成 SEO 信息，返回严格的 JSON 格式（不要 markdown 代码块）：\n
标题：${title}\n
内容（摘要）：${content.substring(0, 2000)}\n
\n请输出格式：{"seo_title": "...", "summary": "...", "tags": ["标签1", "标签2", "标签3"]}`,
  }

  const result = await generateCompletion(prompt)
  try {
    const parsed = JSON.parse(result.trim().replace(/```json|```/g, ''))
    const wordCount = content.length
    return {
      seo_title: parsed.seo_title || title,
      summary: parsed.summary || '',
      tags: parsed.tags || [],
      read_time: Math.max(1, Math.ceil(wordCount / 500)),
    }
  } catch {
    const wordCount = content.length
    return {
      seo_title: title,
      summary: content.substring(0, 200),
      tags: [],
      read_time: Math.max(1, Math.ceil(wordCount / 500)),
    }
  }
}

export async function logTokens(
  articleId: number | null,
  modelId: number,
  step: string,
  promptTokens: number,
  completionTokens: number,
  inputPrice: number,
  outputPrice: number,
) {
  const cost = (promptTokens / 1_000_000) * inputPrice + (completionTokens / 1_000_000) * outputPrice
  await TokenLog.create({
    article_id: articleId,
    model_id: modelId,
    step,
    prompt_tokens: promptTokens,
    completion_tokens: completionTokens,
    total_tokens: promptTokens + completionTokens,
    cost,
  })
}

export async function processContentInjections(
  content: string,
  injectionIds?: number[],
  platform?: string,
  paramValues?: Record<number, Record<string, string>>,
  articleContext?: Record<string, string>,
): Promise<{
  content: string
  scripts: string[]
  styles: string[]
}> {
  const where: any = { is_active: true }
  if (injectionIds?.length) where.id = injectionIds

  const injections = await CodeInjection.findAll({
    where,
    order: [['sort_order', 'ASC']],
  })

  let processed = content
  const scripts: string[] = []
  const styles: string[] = []

  for (const inj of injections) {
    // Resolve template variables in the code
    const params = paramValues?.[inj.id] || {}
    const resolvedCode = resolveSingleModule(inj.code, params, articleContext)

    if (inj.injection_type === 'content') {
      if (inj.placement === 'replace_marker' && inj.marker) {
        processed = processed.replaceAll(`{{injection:${inj.marker}}}`, resolvedCode)
      } else if (inj.placement === 'before') {
        processed = resolvedCode + '\n' + processed
      } else if (inj.placement === 'after') {
        processed = processed + '\n' + resolvedCode
      }
    } else if (inj.injection_type === 'page_script') {
      scripts.push(resolvedCode)
    } else if (inj.injection_type === 'page_style') {
      styles.push(resolvedCode)
    } else if (inj.injection_type === 'platform') {
      if (!platform || inj.platform === platform) {
        scripts.push(`/* platform:${inj.platform || 'all'} */\n${resolvedCode}`)
      }
    }
  }

  return { content: processed, scripts, styles }
}
