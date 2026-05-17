import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import { decrypt } from './encryption'
import type { TextModel } from '../models/Model'

export interface GenParams {
  model: TextModel
  systemPrompt: string
  userPrompt: string
  temperature?: number
  maxTokens?: number
  topP?: number
  topK?: number
  presencePenalty?: number
  frequencyPenalty?: number
}

export async function* generateStream(params: GenParams): AsyncGenerator<string> {
  const {
    model, systemPrompt, userPrompt,
    temperature = model.temperature ?? 0.7,
    maxTokens = model.max_tokens ?? 4096,
    topP = model.top_p ?? 1.0,
    topK = model.top_k ?? undefined,
    presencePenalty = model.presence_penalty ?? 0,
    frequencyPenalty = model.frequency_penalty ?? 0,
  } = params
  const provider = model.provider
  const apiKey = model.api_key ? decrypt(model.api_key) : ''

  if (provider === 'anthropic') {
    const client = new Anthropic({ apiKey })
    const stream = client.messages.stream({
      model: model.model_name,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      max_tokens: maxTokens,
      temperature,
      ...(topK != null ? { top_k: topK } : {}),
    })
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        yield event.delta.text
      }
    }
  } else {
    // OpenAI and custom (OpenAI-compatible API)
    const baseURL = model.base_url || 'https://api.openai.com/v1'
    const client = new OpenAI({ baseURL, apiKey })
    const stream = await client.chat.completions.create({
      model: model.model_name,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      stream: true,
      temperature,
      max_tokens: maxTokens,
      top_p: topP,
      ...(topK != null ? { top_k: topK } : {}),
      presence_penalty: presencePenalty,
      frequency_penalty: frequencyPenalty,
    })
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content
      if (content) yield content
    }
  }
}

export async function generateCompletion(params: GenParams): Promise<string> {
  const {
    model, systemPrompt, userPrompt,
    temperature = model.temperature ?? 0.7,
    maxTokens = model.max_tokens ?? 4096,
    topP = model.top_p ?? 1.0,
    topK = model.top_k ?? undefined,
    presencePenalty = model.presence_penalty ?? 0,
    frequencyPenalty = model.frequency_penalty ?? 0,
  } = params
  const apiKey = model.api_key ? decrypt(model.api_key) : ''

  if (model.provider === 'anthropic') {
    const client = new Anthropic({ apiKey })
    const msg = await client.messages.create({
      model: model.model_name,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      max_tokens: maxTokens,
      temperature,
      ...(topK != null ? { top_k: topK } : {}),
    })
    const block = msg.content.find(b => b.type === 'text')
    return (block as any)?.text || ''
  } else {
    const baseURL = model.base_url || 'https://api.openai.com/v1'
    const client = new OpenAI({ baseURL, apiKey })
    const completion = await client.chat.completions.create({
      model: model.model_name,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature,
      max_tokens: maxTokens,
      top_p: topP,
      ...(topK != null ? { top_k: topK } : {}),
      presence_penalty: presencePenalty,
      frequency_penalty: frequencyPenalty,
    })
    return completion.choices[0]?.message?.content || ''
  }
}

export async function testConnection(model: TextModel): Promise<{ ok: boolean; error?: string }> {
  try {
    const apiKey = model.api_key ? decrypt(model.api_key) : ''
    if (model.provider === 'anthropic') {
      const client = new Anthropic({ apiKey })
      await client.messages.create({
        model: model.model_name,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 10,
      })
    } else {
      const baseURL = model.base_url || 'https://api.openai.com/v1'
      const client = new OpenAI({ baseURL, apiKey })
      await client.chat.completions.create({
        model: model.model_name,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 10,
      })
    }
    return { ok: true }
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Unknown error' }
  }
}
