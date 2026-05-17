import { TextModel } from '../models/Model'
import { Discussion } from '../models/Discussion'
import { DiscussionParticipant } from '../models/DiscussionParticipant'
import { DiscussionMessage } from '../models/DiscussionMessage'
import { getSystemPrompt, getOutputTemplatePrompt } from './discussion-roles'
import { generateStream, generateCompletion } from './model-adapter'

export interface ParticipantConfig {
  model_id: number
  role_type: string
  role_label: string
  system_prompt?: string
  is_synthesizer: boolean
  sort_order: number
}

export interface DiscussionOptions {
  title: string
  topic: string
  constraints?: string
  maxRounds: number
  stopByConsensus: boolean
  consensusThreshold: number
  tokenBudget?: number
  outputTemplate?: string
}

export type DiscussionEvent =
  | { type: 'meta'; discussionId: number; title: string; participants: any[] }
  | { type: 'round'; round: number; total: number }
  | { type: 'thinking'; participantId: number; role: string; model: string }
  | { type: 'chunk'; participantId: number; round: number; content: string }
  | { type: 'agent_done'; participantId: number; round: number; messageId: number; tokens: number }
  | { type: 'consensus_check'; reached: boolean; round: number }
  | { type: 'done'; discussionId: number; summary: string | null }
  | { type: 'error'; error: string }

interface AgentRun {
  participant: any
  content: string
  tokens: number
  messageId: number
}

async function runAgent(
  participant: any,
  round: number,
  systemPrompt: string,
  userPrompt: string,
  discussionId: number,
  onChunk?: (chunk: string) => void,
): Promise<AgentRun> {
  const chunks: string[] = []
  let charCount = 0

  for await (const chunk of generateStream({
    model: participant.model,
    systemPrompt,
    userPrompt,
  })) {
    chunks.push(chunk)
    charCount += chunk.length
    onChunk?.(chunk)
  }

  const content = chunks.join('')
  const tokens = Math.ceil(charCount / 3.5)

  const msg = await DiscussionMessage.create({
    discussion_id: discussionId,
    participant_id: participant.id,
    round,
    role_type: participant.role_type,
    role_label: participant.role_label,
    model_name: participant.model.name,
    content,
    tokens,
  })

  return { participant, content, tokens, messageId: msg.id }
}

export async function* runDiscussion(
  userId: number,
  participants: ParticipantConfig[],
  options: DiscussionOptions,
): AsyncGenerator<DiscussionEvent> {
  const { title, topic, constraints, maxRounds, stopByConsensus } = options
  const sorted = [...participants].sort((a, b) => a.sort_order - b.sort_order)

  // Create discussion record
  const discussion = await Discussion.create({
    user_id: userId,
    title,
    topic,
    constraints: constraints || null,
    status: 'running',
    max_rounds: maxRounds,
    stop_condition: stopByConsensus ? 'consensus' : 'rounds',
    stop_by_consensus: !!stopByConsensus,
  })

  // Create participant records with model data
  const participantRecords: any[] = []
  for (const p of sorted) {
    const model = await TextModel.findByPk(p.model_id)
    if (!model || model.status === 'disabled') {
      yield { type: 'error', error: `模型不可用: ${p.role_label}` }
      await discussion.update({ status: 'stopped' })
      return
    }
    const record = await DiscussionParticipant.create({
      discussion_id: discussion.id,
      model_id: p.model_id,
      role_type: p.role_type,
      role_label: p.role_label,
      system_prompt: p.system_prompt || null,
      sort_order: p.sort_order,
      is_synthesizer: p.is_synthesizer,
    })
    participantRecords.push({ ...record.toJSON(), model })
  }

  yield {
    type: 'meta',
    discussionId: discussion.id,
    title: discussion.title,
    participants: participantRecords.map(p => ({
      id: p.id,
      role_type: p.role_type,
      role_label: p.role_label,
      model_name: p.model.name,
      is_synthesizer: p.is_synthesizer,
    })),
  }

  let totalTokens = 0
  const allMessages: Array<{ role: string; content: string; round: number; participantId: number }> = []

  // ==================== Round 1: Parallel (collect then yield) ====================
  yield { type: 'round', round: 1, total: maxRounds }

  const nonSynthesizers = participantRecords.filter((p: any) => !p.is_synthesizer)

  // Emit thinking for all agents
  for (const p of nonSynthesizers) {
    yield {
      type: 'thinking',
      participantId: p.id,
      role: p.role_label,
      model: p.model.name,
    }
  }

  // Run all agents in parallel, streaming chunks interleaved via callbacks
  const round1Results: AgentRun[] = []
  const pendingRound1 = nonSynthesizers.map(async (p) => {
    const sp = getSystemPrompt(p.role_type, p.system_prompt)
    const up = buildRound1Prompt(topic, constraints, p.role_label)
    return runAgent(p, 1, sp, up, discussion.id, (chunk) => {
      // We can't yield from here, just collect
    })
  })

  for (const result of await Promise.all(pendingRound1)) {
    totalTokens += result.tokens
    round1Results.push(result)
    allMessages.push({
      role: result.participant.role_label,
      content: result.content,
      round: 1,
      participantId: result.participant.id,
    })
  }

  // Yield results in order
  for (const r of round1Results) {
    yield {
      type: 'chunk',
      participantId: r.participant.id,
      round: 1,
      content: r.content,
    }
    yield {
      type: 'agent_done',
      participantId: r.participant.id,
      round: 1,
      messageId: r.messageId,
      tokens: r.tokens,
    }
  }

  // ==================== Round 2+: Serial (stream in real-time) ====================
  for (let round = 2; round <= maxRounds; round++) {
    // Check consensus if enabled
    if (stopByConsensus && round >= 3) {
      const reached = await checkConsensus(topic, allMessages)
      if (reached) {
        yield { type: 'consensus_check', reached: true, round: round - 1 }
        break
      }
    }

    yield { type: 'round', round, total: maxRounds }

    for (const p of nonSynthesizers) {
      const sp = getSystemPrompt(p.role_type, p.system_prompt)
      const up = buildSerialRoundPrompt(topic, constraints, p.role_label, round, allMessages)

      yield {
        type: 'thinking',
        participantId: p.id,
        role: p.role_label,
        model: p.model.name,
      }

      const result = await runAgent(p, round, sp, up, discussion.id)
      totalTokens += result.tokens
      allMessages.push({
        role: result.participant.role_label,
        content: result.content,
        round,
        participantId: result.participant.id,
      })

      yield {
        type: 'chunk',
        participantId: result.participant.id,
        round,
        content: result.content,
      }
      yield {
        type: 'agent_done',
        participantId: result.participant.id,
        round,
        messageId: result.messageId,
        tokens: result.tokens,
      }
    }
  }

  // ==================== Synthesis ====================
  const synthesizer = participantRecords.find((p: any) => p.is_synthesizer)
  let summary: string | null = null

  if (synthesizer) {
    let sp = getSystemPrompt(synthesizer.role_type, synthesizer.system_prompt)
    const templatePrompt = getOutputTemplatePrompt(options.outputTemplate || '')
    if (templatePrompt) {
      sp = sp + '\n\n' + templatePrompt
    }
    const up = buildSynthesisPrompt(topic, allMessages)

    yield {
      type: 'thinking',
      participantId: synthesizer.id,
      role: synthesizer.role_label,
      model: synthesizer.model.name,
    }

    const result = await runAgent(synthesizer, maxRounds + 1, sp, up, discussion.id)
    totalTokens += result.tokens
    summary = result.content

    yield {
      type: 'chunk',
      participantId: synthesizer.id,
      round: maxRounds + 1,
      content: result.content,
    }
    yield {
      type: 'agent_done',
      participantId: synthesizer.id,
      round: maxRounds + 1,
      messageId: result.messageId,
      tokens: result.tokens,
    }
  }

  await discussion.update({
    status: 'completed',
    total_rounds: maxRounds,
    total_tokens: totalTokens,
    summary,
  })

  yield { type: 'done', discussionId: discussion.id, summary }
}

// ==================== Prompt Builders ====================

function buildRound1Prompt(topic: string, constraints?: string | null, role?: string): string {
  let prompt = `## 讨论话题\n${topic}\n\n`
  if (constraints) prompt += `## 讨论约束\n${constraints}\n\n`
  prompt += `## 当前任务\n这是第 1 轮讨论。请根据你的角色定位，对上述话题进行独立分析。`
  prompt += `\n请给出你的初步观点、分析和建议。请直接输出你的发言。`
  return prompt
}

function buildSerialRoundPrompt(
  topic: string,
  constraints: string | null | undefined,
  role: string,
  round: number,
  allMessages: Array<{ role: string; content: string; round: number; participantId: number }>,
): string {
  let prompt = `## 讨论话题\n${topic}\n\n`
  if (constraints) prompt += `## 讨论约束\n${constraints}\n\n`

  prompt += `## 讨论历史\n`
  let currentRound = 0
  for (const msg of allMessages) {
    if (msg.round !== currentRound) {
      currentRound = msg.round
      prompt += `\n=== 第 ${currentRound} 轮 ===\n\n`
    }
    prompt += `**[${msg.role}]**:\n${msg.content}\n\n`
  }

  prompt += `## 当前任务\n这是第 ${round} 轮讨论。你已经看到了所有之前的发言。`
  prompt += `请基于你的角色定位（${role}），对上面的讨论进行回应。`
  prompt += `你可以：支持或反对其他角色的观点（给出理由）、补充新的视角或信息、指出错误或逻辑漏洞。`
  prompt += `\n请直接输出你的发言，不要重复你的角色名。`

  return prompt
}

function buildSynthesisPrompt(
  topic: string,
  allMessages: Array<{ role: string; content: string; round: number; participantId: number }>,
): string {
  let prompt = `## 讨论话题\n${topic}\n\n## 完整讨论记录\n`

  let currentRound = 0
  for (const msg of allMessages) {
    if (msg.round !== currentRound) {
      currentRound = msg.round
      prompt += `\n=== 第 ${currentRound} 轮 ===\n\n`
    }
    prompt += `**[${msg.role}]**:\n${msg.content}\n\n`
  }

  prompt += `\n## 当前任务\n请综合以上所有讨论，输出最终总结。`
  prompt += `你的输出应该包含：## 共识点、## 分歧点、## 关键决策、## 风险与注意事项、## 后续行动建议。`

  return prompt
}

// ==================== Consensus Check ====================

async function checkConsensus(
  topic: string,
  allMessages: Array<{ role: string; content: string; round: number; participantId: number }>,
): Promise<boolean> {
  const lastRoundMsgs = allMessages.filter(m => m.round === allMessages[allMessages.length - 1].round)
  if (lastRoundMsgs.length < 2) return false

  const prompt = `以下是多 AI 讨论中最新一轮各角色的观点。请判断是否已达成共识。

## 最新观点
${lastRoundMsgs.map(m => `[${m.role}]: ${m.content.slice(0, 500)}`).join('\n\n')}

请用 JSON 回复（只输出 JSON，不要其他文字）：
{ "consensus": true/false, "reason": "简短说明" }`

  try {
    // Use the first enabled model for consensus check
    const model = await TextModel.findOne({ where: { status: 'enabled' } })
    if (!model) return false

    const result = await generateCompletion({
      model,
      systemPrompt: '你是一个讨论分析助手。请判断多 AI 讨论是否达成共识。',
      userPrompt: prompt,
    })

    const json = JSON.parse(result.trim())
    return json.consensus === true
  } catch {
    return false
  }
}
