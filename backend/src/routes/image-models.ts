import Router from 'koa-router'
import { ImageModel } from '../models/ImageModel'
import { generateImage } from '../services/image-service'

export const imageModelRoutes = new Router({ prefix: '/image-models' })

imageModelRoutes.get('/', async (ctx) => {
  const models = await ImageModel.findAll({
    order: [['createdAt', 'DESC']],
    attributes: { exclude: ['api_key'] },
  })
  ctx.body = { code: 200, data: models }
})

imageModelRoutes.get('/:id', async (ctx) => {
  const model = await ImageModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }
  ctx.body = { code: 200, data: model }
})

imageModelRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  if (!body.name || !body.provider || !body.model_name) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少必填字段' }
    return
  }
  const model = await ImageModel.create(body)
  ctx.body = { code: 200, data: model }
})

imageModelRoutes.put('/:id', async (ctx) => {
  const model = await ImageModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }
  await model.update(ctx.request.body as any)
  ctx.body = { code: 200, data: model }
})

imageModelRoutes.delete('/:id', async (ctx) => {
  const model = await ImageModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }
  await model.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

imageModelRoutes.post('/:id/test', async (ctx) => {
  const model = await ImageModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '图片模型不存在' }; return }

  try {
    const urls = await generateImage({
      model,
      prompt: 'a small blue square',
      size: '256x256',
      n: 1,
    })
    ctx.body = {
      code: 200,
      data: {
        ok: true,
        message: `测试成功，已生成 ${urls.length} 张图片`,
        preview_url: urls[0] || null,
      },
    }
  } catch (err: any) {
    ctx.body = {
      code: 200,
      data: {
        ok: false,
        message: err.message || '测试失败',
      },
    }
  }
})
