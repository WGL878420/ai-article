import Router from 'koa-router'
import { CodePipeline } from '../models/CodePipeline'
import { executePipeline } from '../services/pipeline-executor'

export const pipelineRoutes = new Router({ prefix: '/pipelines' })

// List all
pipelineRoutes.get('/', async (ctx) => {
  const pipelines = await CodePipeline.findAll({ order: [['createdAt', 'DESC']] })
  ctx.body = { code: 200, data: pipelines }
})

// Get one
pipelineRoutes.get('/:id', async (ctx) => {
  const p = await CodePipeline.findByPk(ctx.params.id)
  if (!p) { ctx.status = 404; ctx.body = { code: 404, message: '流水线不存在' }; return }
  ctx.body = { code: 200, data: p }
})

// Create
pipelineRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  if (!body.name) { ctx.status = 400; ctx.body = { code: 400, message: '缺少名称' }; return }
  const p = await CodePipeline.create({
    name: body.name,
    description: body.description || null,
    steps: JSON.stringify(body.steps || []),
    is_active: body.is_active !== false,
  })
  ctx.body = { code: 200, data: p }
})

// Update
pipelineRoutes.put('/:id', async (ctx) => {
  const p = await CodePipeline.findByPk(ctx.params.id)
  if (!p) { ctx.status = 404; ctx.body = { code: 404, message: '流水线不存在' }; return }
  const body = ctx.request.body as any
  const updates: any = {}
  if (body.name !== undefined) updates.name = body.name
  if (body.description !== undefined) updates.description = body.description
  if (body.steps !== undefined) updates.steps = JSON.stringify(body.steps)
  if (body.is_active !== undefined) updates.is_active = body.is_active
  await p.update(updates)
  ctx.body = { code: 200, data: p }
})

// Toggle active
pipelineRoutes.put('/:id/toggle', async (ctx) => {
  const p = await CodePipeline.findByPk(ctx.params.id)
  if (!p) { ctx.status = 404; ctx.body = { code: 404, message: '流水线不存在' }; return }
  await p.update({ is_active: !p.is_active })
  ctx.body = { code: 200, data: p }
})

// Delete
pipelineRoutes.delete('/:id', async (ctx) => {
  const p = await CodePipeline.findByPk(ctx.params.id)
  if (!p) { ctx.status = 404; ctx.body = { code: 404, message: '流水线不存在' }; return }
  await p.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// Execute a pipeline with context
pipelineRoutes.post('/:id/execute', async (ctx) => {
  const p = await CodePipeline.findByPk(ctx.params.id)
  if (!p) { ctx.status = 404; ctx.body = { code: 404, message: '流水线不存在' }; return }

  const body = ctx.request.body as any
  const articleContext = body.article || {} // { title, content, ... }

  let steps: Array<{ module_id: number; params?: Record<string, string> }> = []
  try { steps = JSON.parse(p.steps) } catch {}

  const result = await executePipeline(steps, articleContext)
  ctx.body = { code: 200, data: result }
})
