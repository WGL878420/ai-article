import { decrypt } from './encryption'
import type { ImageModel } from '../models/ImageModel'

interface GenerateParams {
  model: ImageModel
  prompt: string
  size?: string
  n?: number
}

export async function generateImage(params: GenerateParams): Promise<string[]> {
  const { model, prompt, size, n = 1 } = params
  const apiKey = model.api_key ? decrypt(model.api_key) : ''
  const imageSize = size || model.default_size || '1024x1024'

  switch (model.provider) {
    case 'minimax':
      return generateMiniMax(apiKey, model.model_name, prompt, imageSize, n, model.base_url || undefined)
    case 'openai':
      return generateDalle(apiKey, model.model_name, prompt, imageSize, n)
    case 'stability':
      return generateStability(apiKey, prompt, imageSize, n)
    default:
      throw new Error(`不支持的图片生成提供商: ${model.provider}`)
  }
}

function sizeToAspectRatio(size: string): string {
  const map: Record<string, string> = {
    '1024x1024': '1:1',
    '1792x1024': '16:9',
    '1024x1792': '9:16',
    '256x256': '1:1',
    '512x512': '1:1',
  }
  return map[size] || '1:1'
}

async function generateMiniMax(apiKey: string, modelName: string, prompt: string, size: string, n: number, baseUrl?: string): Promise<string[]> {
  const apiUrl = baseUrl || 'https://api.minimaxi.com/v1/image_generation'
  const body = {
    model: modelName || 'image-01',
    prompt,
    n,
    aspect_ratio: sizeToAspectRatio(size),
    response_format: 'url',
    prompt_optimizer: true,
  }

  console.log('[MiniMax] Request:', JSON.stringify({ url: apiUrl, model: body.model, n: body.n, aspect_ratio: body.aspect_ratio }, null, 2))

  const resp = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const text = await resp.text()
  console.log('[MiniMax] Response status:', resp.status, 'body preview:', text.substring(0, 300))

  if (!resp.ok) {
    throw new Error(`MiniMax API 错误 (${resp.status}): ${text}`)
  }

  let data: any
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`MiniMax 返回非 JSON: ${text.substring(0, 200)}`)
  }

  // Check for API-level errors
  if (data.code && data.code !== 0) {
    throw new Error(`MiniMax API 错误 [${data.code}]: ${data.msg || data.message || '未知错误'}`)
  }
  if (data.base_resp?.status_code && data.base_resp.status_code !== 0) {
    throw new Error(`MiniMax API 错误 [${data.base_resp.status_code}]: ${data.base_resp.status_msg || '未知错误'}`)
  }

  const urls: string[] = []
  if (data.data?.image_urls) {
    urls.push(...data.data.image_urls)
  } else if (data.data?.url) {
    urls.push(data.data.url)
  } else if (data.output?.url) {
    urls.push(data.output.url)
  }

  if (!urls.length) {
    console.error('[MiniMax] Could not extract URLs from response:', JSON.stringify(data).substring(0, 500))
    throw new Error('MiniMax 返回成功但未包含图片 URL，请检查 API 响应格式')
  }

  console.log('[MiniMax] Generated URLs:', urls.length)
  return urls
}

async function generateDalle(apiKey: string, modelName: string, prompt: string, size: string, n: number): Promise<string[]> {
  const resp = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelName || 'dall-e-3',
      prompt,
      n,
      size,
      response_format: 'url',
    }),
  })

  if (!resp.ok) {
    const err = await resp.text()
    throw new Error(`DALL-E API 错误 (${resp.status}): ${err}`)
  }

  const data = await resp.json() as any
  return (data.data || []).map((d: any) => d.url).filter(Boolean)
}

async function generateStability(apiKey: string, prompt: string, size: string, n: number): Promise<string[]> {
  const [w, h] = size.split('x').map(Number)
  const resp = await fetch('https://api.stability.ai/v2beta/stable-image/generate/core', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      output_format: 'png',
    }),
  })

  if (!resp.ok) {
    const err = await resp.text()
    throw new Error(`Stability API 错误 (${resp.status}): ${err}`)
  }

  const data = await resp.json() as any
  // Stability returns base64, convert to data URL
  if (data.image) {
    return [`data:image/png;base64,${data.image}`]
  }
  return []
}
