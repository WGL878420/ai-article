import Router from 'koa-router'
import { checkSensitive, replaceAll } from '../services/sensitive-service'
import { TextModel } from '../models/Model'

export const sensitiveRoutes = new Router({ prefix: '/sensitive' })

// Check text for sensitive words
sensitiveRoutes.post('/check', async (ctx) => {
  const { text } = ctx.request.body as any
  if (!text) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供待检查的文本' }
    return
  }
  const results = checkSensitive(String(text))
  ctx.body = { code: 200, data: { count: results.length, words: results } }
})

// AI auto-fix: replace sensitive words
sensitiveRoutes.post('/auto-fix', async (ctx) => {
  const { text, model_id } = ctx.request.body as any
  if (!text) {
    ctx.status = 400
    ctx.body = { code: 400, message: '请提供文本' }
    return
  }

  const results = checkSensitive(String(text))
  if (!results.length) {
    ctx.body = { code: 200, data: { text, replaced: 0, message: '未检测到敏感词' } }
    return
  }

  // Find an enabled text model for AI fixing
  let model = null
  if (model_id) {
    model = await TextModel.findByPk(model_id)
  }
  if (!model) {
    model = await TextModel.findOne({ where: { status: 'enabled' } })
  }

  if (!model || !model.api_key) {
    // No AI model available — use simple masking fallback
    const maskMap = new Map<string, string>()
    for (const r of results) {
      maskMap.set(r.word, '*'.repeat(r.word.length))
    }
    const fixed = replaceAll(String(text), maskMap)
    ctx.body = { code: 200, data: { text: fixed, replaced: results.length, message: '已使用掩码替换（无可用 AI 模型）' } }
    return
  }

  // Use AI to rewrite the text, replacing sensitive words
  const wordsList = [...new Set(results.map(r => r.word))].join('、')
  const prompt = `请将以下文本中的敏感词汇替换为安全、中性的表达，保持原意和行文风格不变。需要替换的词包括：${wordsList}。只输出修改后的完整文本，不要任何解释。\n\n原始文本：\n${text}`

  try {
    const baseUrl = model.base_url || 'https://api.openai.com/v1'
    const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${model.api_key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model.model_name,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 4096,
      }),
    })
    const data: any = await response.json()
    if (!response.ok || !data.choices?.[0]?.message?.content) {
      throw new Error(data.error?.message || `HTTP ${response.status}`)
    }
    const rewritten = data.choices[0].message.content.trim()
    ctx.body = { code: 200, data: { text: rewritten, replaced: results.length, message: `AI 已修复 ${results.length} 处敏感词` } }
  } catch (err: any) {
    // Fallback: simple masking
    const maskMap = new Map<string, string>()
    for (const r of results) {
      maskMap.set(r.word, '*'.repeat(r.word.length))
    }
    const fixed = replaceAll(String(text), maskMap)
    ctx.body = { code: 200, data: { text: fixed, replaced: results.length, message: `AI 修复失败 (${err.message})，已使用掩码替换` } }
  }
})
