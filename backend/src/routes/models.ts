import Router from 'koa-router'
import { TextModel } from '../models/Model'
import { testConnection } from '../services/model-adapter'

export const modelRoutes = new Router({ prefix: '/models' })

// List all models
modelRoutes.get('/', async (ctx) => {
  const models = await TextModel.findAll({
    order: [['createdAt', 'DESC']],
    attributes: { exclude: ['api_key'] },
  })
  ctx.body = { code: 200, data: models }
})

// Get single model
modelRoutes.get('/:id', async (ctx) => {
  const model = await TextModel.findByPk(ctx.params.id, {
    attributes: { exclude: ['api_key'] },
  })
  if (!model) {
    ctx.status = 404
    ctx.body = { code: 404, message: '模型不存在' }
    return
  }
  ctx.body = { code: 200, data: model }
})

// Create model
modelRoutes.post('/', async (ctx) => {
  const { name, provider, model_name, base_url, api_key, price_per_1m_input, price_per_1m_output, temperature, max_tokens, top_p, top_k, presence_penalty, frequency_penalty } = ctx.request.body as any
  const model = await TextModel.create({
    name, provider, model_name, base_url, api_key,
    price_per_1m_input, price_per_1m_output,
    temperature, max_tokens, top_p, top_k, presence_penalty, frequency_penalty,
  })
  // Return model without API key
  const result = model.toJSON()
  delete (result as any).api_key
  ctx.body = { code: 200, data: result }
})

// Update model
modelRoutes.put('/:id', async (ctx) => {
  const model = await TextModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }
  await model.update(ctx.request.body as any)
  ctx.body = { code: 200, data: model }
})

// Test model connection
modelRoutes.post('/:id/test', async (ctx) => {
  const model = await TextModel.findByPk(ctx.params.id)
  if (!model) {
    ctx.status = 404
    ctx.body = { code: 404, message: '模型不存在' }
    return
  }
  const result = await testConnection(model)
  ctx.body = { code: 200, data: { success: result.ok, message: result.ok ? '连接成功' : (result.error || '连接失败') } }
})

// Delete model
modelRoutes.delete('/:id', async (ctx) => {
  const model = await TextModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }
  await model.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})
