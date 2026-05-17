import Router from 'koa-router'
import { CreativeModel } from '../models/CreativeModel'

export const creativeModelRoutes = new Router({ prefix: '/creative-models' })

creativeModelRoutes.get('/', async (ctx) => {
  const models = await CreativeModel.findAll({
    order: [['createdAt', 'DESC']],
    attributes: { exclude: ['api_key'] },
  })
  ctx.body = { code: 200, data: models }
})

creativeModelRoutes.get('/:id', async (ctx) => {
  const model = await CreativeModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }
  ctx.body = { code: 200, data: model }
})

creativeModelRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  if (!body.name || !body.model_type) {
    ctx.status = 400
    ctx.body = { code: 400, message: '缺少必填字段（name, model_type）' }
    return
  }
  const model = await CreativeModel.create(body)
  const result = model.toJSON()
  delete (result as any).api_key
  ctx.body = { code: 200, data: result }
})

creativeModelRoutes.put('/:id', async (ctx) => {
  const model = await CreativeModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }
  await model.update(ctx.request.body as any)
  ctx.body = { code: 200, data: model }
})

creativeModelRoutes.delete('/:id', async (ctx) => {
  const model = await CreativeModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }
  await model.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

creativeModelRoutes.post('/:id/test', async (ctx) => {
  const model = await CreativeModel.findByPk(ctx.params.id)
  if (!model) { ctx.status = 404; ctx.body = { code: 404, message: '模型不存在' }; return }

  const baseUrl = model.base_url || 'https://api.minimaxi.com'
  const apiKey = model.api_key
  if (!apiKey) {
    ctx.body = { code: 200, data: { ok: false, message: '未配置 API Key' } }
    return
  }

  try {
    let endpoint: string
    let body: Record<string, any>

    if (model.model_type === 'lyrics') {
      endpoint = `${baseUrl}/v1/lyrics_generation`
      body = {
        mode: model.lyrics_mode || 'write_full_song',
        prompt: '一首关于春天的短诗',
      }
    } else {
      endpoint = `${baseUrl}/v1/music_generation`
      body = {
        model: model.model_name || 'music-2.6',
        prompt: '流行,轻快,温暖',
        lyrics: '[verse]\n测试歌词\n春风拂面暖意浓\n花开满地香气重',
        audio_setting: {
          sample_rate: model.audio_sample_rate || 44100,
          bitrate: model.audio_bitrate || 256000,
          format: model.audio_format || 'mp3',
        },
      }
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    const data: any = await response.json()
    if (response.ok && data.base_resp?.status_code === 0) {
      ctx.body = { code: 200, data: { ok: true, message: `测试成功 — ${model.model_type === 'lyrics' ? '歌词' : '音乐'}生成接口正常` } }
    } else {
      const errMsg = data.base_resp?.status_msg || data.error?.message || `HTTP ${response.status}`
      ctx.body = { code: 200, data: { ok: false, message: `测试失败: ${errMsg}` } }
    }
  } catch (err: any) {
    ctx.body = { code: 200, data: { ok: false, message: err.message || '测试请求失败' } }
  }
})
