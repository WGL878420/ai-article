import Router from 'koa-router'
import { ImageModel } from '../models/ImageModel'
import { GeneratedImage } from '../models/GeneratedImage'
import { generateImage } from '../services/image-service'
import { downloadImage } from '../services/image-storage'

export const imageRoutes = new Router({ prefix: '/images' })

// Generate images using a configured image model
imageRoutes.post('/generate', async (ctx) => {
  const { image_model_id, prompt, size, n, article_id } = ctx.request.body as any

  if (!prompt) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供图片描述 (prompt)' }
    return
  }

  let model: ImageModel | null = null
  if (image_model_id) {
    model = await ImageModel.findByPk(image_model_id)
    if (!model || model.status !== 'enabled') {
      model = null
    }
  }
  if (!model) {
    model = await ImageModel.findOne({ where: { status: 'enabled' } })
  }

  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的图片生成模型' }
    return
  }

  try {
    const urls = await generateImage({ model, prompt, size, n })

    // Download each image and save locally
    const localUrls: string[] = []
    for (const url of urls) {
      const localUrl = await downloadImage(url)
      if (localUrl) {
        localUrls.push(localUrl)
        await GeneratedImage.create({
          prompt,
          image_url: localUrl,
          provider: model.provider,
          model_name: model.model_name,
          article_id: article_id || null,
          size: size || model.default_size,
        })
      } else {
        // Fallback: keep external URL if download fails
        localUrls.push(url)
        await GeneratedImage.create({
          prompt,
          image_url: url,
          provider: model.provider,
          model_name: model.model_name,
          article_id: article_id || null,
          size: size || model.default_size,
        })
      }
    }

    ctx.body = { code: 200, data: { urls: localUrls, model: model.name, prompt } }
  } catch (err: any) {
    console.error('[Image] Generation error:', err)
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '图片生成失败' }
  }
})
