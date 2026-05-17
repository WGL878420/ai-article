import Router from 'koa-router'
import { CarouselImage } from '../models/CarouselImage'

export const carouselRoutes = new Router({ prefix: '/carousel' })

// List all carousel images (ordered by slide_index)
carouselRoutes.get('/', async (ctx) => {
  const images = await CarouselImage.findAll({ order: [['slide_index', 'ASC']] })
  ctx.body = { code: 200, data: images }
})

// Save/update carousel images (batch upsert)
carouselRoutes.post('/', async (ctx) => {
  const { images } = ctx.request.body as any

  if (!images || !Array.isArray(images) || !images.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供 images 数组' }
    return
  }

  const saved: any[] = []
  for (const img of images) {
    const [record] = await CarouselImage.upsert({
      slide_index: img.slide_index ?? img.slideIndex,
      title: img.title || '',
      image_url: img.image_url ?? img.imageUrl,
      prompt: img.prompt || '',
      size: img.size || '1792x1024',
    })
    saved.push(record)
  }

  ctx.body = { code: 200, data: saved, message: '保存成功' }
})

// Delete all carousel images (for regeneration)
carouselRoutes.delete('/', async (ctx) => {
  await CarouselImage.destroy({ where: {} })
  ctx.body = { code: 200, message: '已清空轮播图片' }
})
