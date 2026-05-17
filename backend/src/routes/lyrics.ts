import Router from 'koa-router'
import { CreativeModel } from '../models/CreativeModel'
import { GeneratedLyrics } from '../models/GeneratedLyrics'

export const lyricsRoutes = new Router({ prefix: '/lyrics' })

// List all generated lyrics
lyricsRoutes.get('/', async (ctx) => {
  const { page = '1', pageSize = '50' } = ctx.query as any
  const offset = (parseInt(page) - 1) * parseInt(pageSize)
  const { rows, count } = await GeneratedLyrics.findAndCountAll({
    order: [['createdAt', 'DESC']],
    limit: parseInt(pageSize),
    offset,
  })
  ctx.body = { code: 200, data: { list: rows, total: count } }
})

// Get single lyrics
lyricsRoutes.get('/:id', async (ctx) => {
  const item = await GeneratedLyrics.findByPk(ctx.params.id)
  if (!item) { ctx.status = 404; ctx.body = { code: 404, message: '歌词不存在' }; return }
  ctx.body = { code: 200, data: item }
})

// Delete lyrics
lyricsRoutes.delete('/:id', async (ctx) => {
  const item = await GeneratedLyrics.findByPk(ctx.params.id)
  if (!item) { ctx.status = 404; ctx.body = { code: 404, message: '歌词不存在' }; return }
  await item.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// Batch delete
lyricsRoutes.post('/batch-delete', async (ctx) => {
  const { ids } = ctx.request.body as any
  if (!ids || !Array.isArray(ids) || !ids.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供要删除的 ID 列表' }
    return
  }
  await GeneratedLyrics.destroy({ where: { id: ids } })
  ctx.body = { code: 200, message: `已删除 ${ids.length} 条歌词` }
})

// Generate lyrics using a configured creative model
lyricsRoutes.post('/generate', async (ctx) => {
  const { creative_model_id, prompt, mode, article_id } = ctx.request.body as any

  if (!prompt) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请输入歌词创作提示 (prompt)' }
    return
  }

  let model = await findLyricsModel(creative_model_id)
  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的歌词生成模型，请先在模型管理中添加' }
    return
  }

  const baseUrl = model.base_url || 'https://api.minimaxi.com'

  try {
    const response = await fetch(`${baseUrl}/v1/lyrics_generation`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${model.api_key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mode: mode || model.lyrics_mode || 'write_full_song',
        prompt,
      }),
    })

    const data: any = await response.json()
    if (!response.ok || data.base_resp?.status_code !== 0) {
      const errMsg = data.base_resp?.status_msg || data.error?.message || `HTTP ${response.status}`
      ctx.status = 500
      ctx.body = { code: 500, message: `歌词生成失败: ${errMsg}` }
      return
    }

    // Extract lyrics content from response
    const lyricsContent = data.lyrics || data.data?.lyrics || JSON.stringify(data)

    const record = await GeneratedLyrics.create({
      prompt,
      lyrics_content: lyricsContent,
      mode: mode || model.lyrics_mode || 'write_full_song',
      provider: model.provider,
      model_name: model.model_name || '',
      article_id: article_id || null,
    })

    ctx.body = { code: 200, data: record }
  } catch (err: any) {
    console.error('[Lyrics] Generation error:', err)
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '歌词生成失败' }
  }
})

async function findLyricsModel(creativeModelId?: number): Promise<CreativeModel | null> {
  if (creativeModelId) {
    const m = await CreativeModel.findByPk(creativeModelId)
    if (m && m.model_type === 'lyrics' && m.status === 'enabled') return m
  }
  return await CreativeModel.findOne({ where: { model_type: 'lyrics', status: 'enabled' } })
}
