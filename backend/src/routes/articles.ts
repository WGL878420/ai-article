import Router from 'koa-router'
import { Article } from '../models/Article'
import { GeneratedImage } from '../models/GeneratedImage'
import { ImageModel } from '../models/ImageModel'
import { PublishLog } from '../models/PublishLog'
import { ArticleVersion } from '../models/ArticleVersion'
import { generateImage } from '../services/image-service'
import { downloadImage } from '../services/image-storage'
import { processContentInjections } from '../services/write-service'
import { Op } from 'sequelize'

export const articleRoutes = new Router({ prefix: '/articles' })

// List articles with search and filter
articleRoutes.get('/', async (ctx) => {
  const { status, keyword, page = '1', pageSize = '20' } = ctx.query
  const where: any = {}
  if (status) where.status = status
  if (keyword) {
    where.title = { [Op.like]: `%${keyword}%` }
  }
  const offset = (Number(page) - 1) * Number(pageSize)
  const { rows, count } = await Article.findAndCountAll({
    where,
    order: [['createdAt', 'DESC']],
    offset,
    limit: Number(pageSize),
  })
  ctx.body = { code: 200, data: { list: rows, total: count, page: Number(page), pageSize: Number(pageSize) } }
})

// Get single article
articleRoutes.get('/:id', async (ctx) => {
  const article = await Article.findByPk(ctx.params.id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }
  ctx.body = { code: 200, data: article }
})

// Create article
articleRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  const article = await Article.create(body)
  ctx.body = { code: 200, data: article }
})

// Update article
articleRoutes.put('/:id', async (ctx) => {
  const article = await Article.findByPk(ctx.params.id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }
  await article.update(ctx.request.body as any)
  ctx.body = { code: 200, data: article }
})

// Delete article
articleRoutes.delete('/:id', async (ctx) => {
  const article = await Article.findByPk(ctx.params.id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }

  // Delete related records first to avoid FK constraint errors
  await GeneratedImage.destroy({ where: { article_id: article.id } })
  await PublishLog.destroy({ where: { article_id: article.id } })
  await ArticleVersion.destroy({ where: { article_id: article.id } })
  try {
    const { ArticlePlatform } = await import('../models/ArticlePlatform')
    await ArticlePlatform.destroy({ where: { article_id: article.id } })
  } catch {}

  await article.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// Apply content injections to an existing article
articleRoutes.post('/:id/apply-injections', async (ctx) => {
  const article = await Article.findByPk(ctx.params.id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }

  const { injection_ids } = ctx.request.body as any || {}
  const result = await processContentInjections(article.content, injection_ids?.length ? injection_ids : undefined)

  await article.update({ content: result.content })
  ctx.body = { code: 200, data: { content: result.content, scriptCount: result.scripts.length, styleCount: result.styles.length } }
})

// ---- Article Images ----

// Get all generated images for an article
articleRoutes.get('/:id/images', async (ctx) => {
  const images = await GeneratedImage.findAll({
    where: { article_id: ctx.params.id },
    order: [['createdAt', 'ASC']],
  })
  ctx.body = { code: 200, data: images }
})

// Analyze article to find image insertion points
articleRoutes.post('/:id/images/analyze', async (ctx) => {
  const article = await Article.findByPk(ctx.params.id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }

  const content = article.content || ''
  const suggestions: Array<{ position: number; heading: string; prompt: string; before: string }> = []

  // Find H2 headings and suggest images after them
  const headingRegex = /^##\s+(.+)$/gm
  let match: RegExpExecArray | null
  const title = article.title || '文章'

  while ((match = headingRegex.exec(content)) !== null) {
    const heading = match[1].trim()
    const pos = match.index + match[0].length
    // Get context before this heading for the prompt
    const contextStart = Math.max(0, match.index - 100)
    const context = content.substring(contextStart, pos)

    suggestions.push({
      position: pos,
      heading,
      prompt: `为文章"${title}"的章节"${heading}"生成配图`,
      before: context.substring(context.length - 60),
    })
  }

  // If no headings found, suggest one image at the beginning
  if (!suggestions.length && content) {
    suggestions.push({
      position: 0,
      heading: title,
      prompt: `为文章"${title}"生成封面配图`,
      before: '',
    })
  }

  ctx.body = { code: 200, data: { suggestions } }
})

// Generate images for article and insert/append
articleRoutes.post('/:id/images/generate', async (ctx) => {
  const article = await Article.findByPk(ctx.params.id)
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return }

  const { prompts, image_model_id } = ctx.request.body as any
  // prompts: Array<{ prompt: string; size?: string }>
  if (!prompts?.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少 prompts 参数' }
    return
  }

  // Get image model
  let model: ImageModel | null = null
  if (image_model_id) model = await ImageModel.findByPk(image_model_id)
  if (!model) model = await ImageModel.findOne({ where: { status: 'enabled' } })
  if (!model) {
    const allCount = await ImageModel.count()
    const enabledCount = await ImageModel.count({ where: { status: 'enabled' } })
    const msg = allCount === 0
      ? '没有配置图片生成模型，请先在模型管理中添加'
      : `没有启用的图片生成模型（共 ${allCount} 个，${enabledCount} 个启用，${allCount - enabledCount} 个禁用）`
    ctx.status = 400
    ctx.body = { code: 400, message: msg }
    return
  }

  const results: Array<{ url: string; prompt: string; id: number }> = []
  const errors: Array<{ prompt: string; error: string }> = []

  for (const item of prompts) {
    try {
      const urls = await generateImage({
        model: model!,
        prompt: item.prompt,
        size: item.size || model!.default_size || '1024x1024',
        n: 1,
      })
      for (const url of urls) {
        const localUrl = await downloadImage(url) || url
        const img = await GeneratedImage.create({
          prompt: item.prompt,
          image_url: localUrl,
          provider: model!.provider,
          model_name: model!.model_name,
          article_id: article.id,
          size: item.size || model!.default_size || '1024x1024',
        })
        results.push({ url: localUrl, prompt: item.prompt, id: img.id })
      }
    } catch (err: any) {
      errors.push({ prompt: item.prompt, error: err.message || '生成失败' })
    }
  }

  ctx.body = { code: 200, data: { results, errors } }
})

// Get platforms selected for an article
articleRoutes.get('/:id/platforms', async (ctx) => {
  const { ArticlePlatform } = await import('../models/ArticlePlatform')
  const articleId = Number(ctx.params.id)
  const articlePlatforms = await ArticlePlatform.findAll({
    where: { article_id: articleId },
  })
  ctx.body = { code: 200, data: articlePlatforms }
})
