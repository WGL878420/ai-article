import Router from 'koa-router'
import { GeneratedImage } from '../models/GeneratedImage'
import { deleteLocalImage } from '../services/image-storage'

export const galleryRoutes = new Router({ prefix: '/gallery' })

// List all generated images
galleryRoutes.get('/', async (ctx) => {
  const { page = '1', pageSize = '50' } = ctx.query as any
  const offset = (parseInt(page) - 1) * parseInt(pageSize)
  const { rows, count } = await GeneratedImage.findAndCountAll({
    order: [['createdAt', 'DESC']],
    limit: parseInt(pageSize),
    offset,
  })
  ctx.body = { code: 200, data: { list: rows, total: count } }
})

// Delete image
galleryRoutes.delete('/:id', async (ctx) => {
  const img = await GeneratedImage.findByPk(ctx.params.id)
  if (!img) { ctx.status = 404; ctx.body = { code: 404, message: '图片不存在' }; return }
  deleteLocalImage(img.image_url)
  await img.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// Batch delete
galleryRoutes.post('/batch-delete', async (ctx) => {
  const { ids } = ctx.request.body as any
  if (!ids?.length) { ctx.status = 400; ctx.body = { code: 400, message: '请提供图片 IDs' }; return }
  const images = await GeneratedImage.findAll({ where: { id: ids } })
  for (const img of images) {
    deleteLocalImage(img.image_url)
  }
  await GeneratedImage.destroy({ where: { id: ids } })
  ctx.body = { code: 200, message: `已删除 ${ids.length} 张图片` }
})
