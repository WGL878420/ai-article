import Router from 'koa-router'
import { CreativeModel } from '../models/CreativeModel'
import { GeneratedMusic } from '../models/GeneratedMusic'

export const musicRoutes = new Router({ prefix: '/music' })

// List all generated music
musicRoutes.get('/', async (ctx) => {
  const { page = '1', pageSize = '50' } = ctx.query as any
  const offset = (parseInt(page) - 1) * parseInt(pageSize)
  const { rows, count } = await GeneratedMusic.findAndCountAll({
    order: [['createdAt', 'DESC']],
    limit: parseInt(pageSize),
    offset,
  })
  ctx.body = { code: 200, data: { list: rows, total: count } }
})

// Get single music
musicRoutes.get('/:id', async (ctx) => {
  const item = await GeneratedMusic.findByPk(ctx.params.id)
  if (!item) { ctx.status = 404; ctx.body = { code: 404, message: '音乐不存在' }; return }
  ctx.body = { code: 200, data: item }
})

// Delete music
musicRoutes.delete('/:id', async (ctx) => {
  const item = await GeneratedMusic.findByPk(ctx.params.id)
  if (!item) { ctx.status = 404; ctx.body = { code: 404, message: '音乐不存在' }; return }
  await item.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// Batch delete
musicRoutes.post('/batch-delete', async (ctx) => {
  const { ids } = ctx.request.body as any
  if (!ids || !Array.isArray(ids) || !ids.length) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供要删除的 ID 列表' }
    return
  }
  await GeneratedMusic.destroy({ where: { id: ids } })
  ctx.body = { code: 200, message: `已删除 ${ids.length} 条音乐` }
})

// Generate music using a configured creative model
musicRoutes.post('/generate', async (ctx) => {
  const { creative_model_id, prompt, lyrics, article_id } = ctx.request.body as any

  if (!prompt) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请输入音乐描述 (prompt)' }
    return
  }

  const model = await findMusicModel(creative_model_id)
  if (!model) {
    ctx.status = 400
    ctx.body = { code: 400, message: '没有可用的音乐生成模型，请先在模型管理中添加' }
    return
  }

  const baseUrl = model.base_url || 'https://api.minimaxi.com'

  try {
    const body: Record<string, any> = {
      model: model.model_name || 'music-2.6',
      prompt,
      audio_setting: {
        sample_rate: model.audio_sample_rate || 44100,
        bitrate: model.audio_bitrate || 256000,
        format: model.audio_format || 'mp3',
      },
    }
    if (lyrics) {
      body.lyrics = lyrics
    }

    const response = await fetch(`${baseUrl}/v1/music_generation`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${model.api_key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    const data: any = await response.json()

    // MiniMax music API may return a task_id for async generation
    const audioUrl = data.audio_url || data.data?.audio_url || null

    if (!response.ok || (data.base_resp && data.base_resp.status_code !== 0)) {
      const errMsg = data.base_resp?.status_msg || data.error?.message || `HTTP ${response.status}`

      // Save failed record
      const record = await GeneratedMusic.create({
        prompt,
        lyrics: lyrics || null,
        audio_url: null,
        provider: model.provider,
        model_name: model.model_name || '',
        article_id: article_id || null,
        audio_sample_rate: model.audio_sample_rate || 44100,
        audio_bitrate: model.audio_bitrate || 256000,
        audio_format: model.audio_format || 'mp3',
        status: 'failed',
        error_message: errMsg,
      })

      ctx.status = 500
      ctx.body = { code: 500, message: `音乐生成失败: ${errMsg}`, data: record }
      return
    }

    const record = await GeneratedMusic.create({
      prompt,
      lyrics: lyrics || null,
      audio_url: audioUrl,
      provider: model.provider,
      model_name: model.model_name || '',
      article_id: article_id || null,
      audio_sample_rate: model.audio_sample_rate || 44100,
      audio_bitrate: model.audio_bitrate || 256000,
      audio_format: model.audio_format || 'mp3',
      status: audioUrl ? 'completed' : 'pending',
    })

    ctx.body = { code: 200, data: record }
  } catch (err: any) {
    console.error('[Music] Generation error:', err)
    ctx.status = 500
    ctx.body = { code: 500, message: err.message || '音乐生成失败' }
  }
})

async function findMusicModel(creativeModelId?: number): Promise<CreativeModel | null> {
  if (creativeModelId) {
    const m = await CreativeModel.findByPk(creativeModelId)
    if (m && m.model_type === 'music' && m.status === 'enabled') return m
  }
  return await CreativeModel.findOne({ where: { model_type: 'music', status: 'enabled' } })
}
