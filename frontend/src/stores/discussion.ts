import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'

interface DiscussionMetaEvent {
  type: 'meta'
  discussionId: number
  title: string
  participants: any[]
}
interface DiscussionRoundEvent { type: 'round'; round: number; total: number }
interface DiscussionThinkingEvent { type: 'thinking'; participantId: number; role: string; model: string }
interface DiscussionChunkEvent { type: 'chunk'; participantId: number; round: number; content: string }
interface DiscussionAgentDoneEvent { type: 'agent_done'; participantId: number; round: number; messageId: number; tokens: number }
interface DiscussionConsensusEvent { type: 'consensus_check'; reached: boolean; round: number }
interface DiscussionDoneEvent { type: 'done'; discussionId: number; summary: string | null }
interface DiscussionErrorEvent { type: 'error'; error: string }
type DiscussionEvent = DiscussionMetaEvent | DiscussionRoundEvent | DiscussionThinkingEvent | DiscussionChunkEvent | DiscussionAgentDoneEvent | DiscussionConsensusEvent | DiscussionDoneEvent | DiscussionErrorEvent

export interface Participant {
  id: number
  role_type: string
  role_label: string
  model_name: string
  is_synthesizer: boolean
}

export interface DiscussionMessage {
  id: number
  discussion_id: number
  participant_id: number | null
  round: number
  role_type: string | null
  role_label: string | null
  model_name: string | null
  content: string
  is_user_message: boolean
  tokens: number
  createdAt: string
}

export interface DiscussionItem {
  id: number
  title: string
  topic: string
  status: string
  total_rounds: number
  max_rounds: number
  total_tokens: number
  summary: string | null
  createdAt: string
  participants?: Participant[]
  messages?: DiscussionMessage[]
  forks?: { id: number; title: string; status: string }[]
}

export interface DiscussionTemplate {
  id: number
  name: string
  is_default: boolean
  createdAt: string
  participants?: TemplateParticipant[]
}

export interface TemplateParticipant {
  id: number
  model_id: number
  role_type: string
  role_label: string
  system_prompt: string | null
  sort_order: number
  is_synthesizer: boolean
}

export const useDiscussionStore = defineStore('discussion', () => {
  const currentId = ref<number | null>(null)
  const isRunning = ref(false)
  const currentRound = ref(0)
  const totalRounds = ref(0)
  const activeSpeaker = ref<any>(null)
  const participants = ref<Participant[]>([])
  const messages = ref<DiscussionMessage[]>([])
  const abortController = ref<AbortController | null>(null)

  const sortedMessages = computed(() => {
    return [...messages.value].sort((a, b) => {
      if (a.round !== b.round) return a.round - b.round
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    })
  })

  const messagesByRound = computed(() => {
    const map = new Map<number, DiscussionMessage[]>()
    for (const m of messages.value) {
      const list = map.get(m.round) || []
      list.push(m)
      map.set(m.round, list)
    }
    return map
  })

  function reset() {
    currentId.value = null
    isRunning.value = false
    currentRound.value = 0
    totalRounds.value = 0
    activeSpeaker.value = null
    participants.value = []
    messages.value = []
    abortController.value = null
  }

  async function startDiscussion(params: {
    title: string
    topic: string
    constraints?: string
    participants: any[]
    template_id?: number
    max_rounds: number
    stop_by_consensus: boolean
    token_budget?: number
    output_template?: string
  }): Promise<void> {
    reset()
    isRunning.value = true

    const controller = new AbortController()
    abortController.value = controller

    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('/api/discussion/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(params),
        signal: controller.signal,
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No response body')

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event: DiscussionEvent = JSON.parse(line.slice(6))
              handleEvent(event)
            } catch {}
          }
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        throw e
      }
    } finally {
      isRunning.value = false
      activeSpeaker.value = null
    }
  }

  function handleEvent(event: DiscussionEvent) {
    switch (event.type) {
      case 'meta':
        currentId.value = event.discussionId
        participants.value = event.participants
        break
      case 'round':
        currentRound.value = event.round
        totalRounds.value = event.total
        break
      case 'thinking':
        activeSpeaker.value = participants.value.find(p => p.id === event.participantId)
        break
      case 'chunk': {
        const existing = messages.value.find(m =>
          m.participant_id === event.participantId && m.round === event.round && !m.id,
        )
        if (existing) {
          existing.content += event.content
        } else {
          const p = participants.value.find(x => x.id === event.participantId)
          messages.value.push({
            id: 0,
            discussion_id: currentId.value || 0,
            participant_id: event.participantId,
            round: event.round,
            role_type: p?.role_type || '',
            role_label: p?.role_label || '',
            model_name: p?.model_name || '',
            content: event.content,
            is_user_message: false,
            tokens: 0,
            createdAt: new Date().toISOString(),
          })
        }
        break
      }
      case 'agent_done': {
        const msg = messages.value.find(m =>
          m.participant_id === event.participantId && m.round === event.round && !m.id,
        )
        if (msg) {
          msg.id = event.messageId
          msg.tokens = event.tokens
        }
        activeSpeaker.value = null
        break
      }
      case 'done':
        isRunning.value = false
        break
      case 'error':
        isRunning.value = false
        break
    }
  }

  function stopDiscussion() {
    abortController.value?.abort()
    isRunning.value = false
    if (currentId.value) {
      axios.post(`/api/discussion/${currentId.value}/stop`).catch(() => {})
    }
  }

  async function loadDiscussion(id: number) {
    reset()
    const res = await axios.get(`/api/discussion/${id}`)
    if (res.data.code === 200) {
      const d = res.data.data
      currentId.value = d.id
      participants.value = d.participants || []
      messages.value = d.messages || []
      currentRound.value = d.total_rounds
      totalRounds.value = d.max_rounds
    }
  }

  async function sendUserMessage(content: string) {
    if (!currentId.value) return
    const res = await axios.post(`/api/discussion/${currentId.value}/message`, { content })
    if (res.data.code === 200) {
      messages.value.push(res.data.data)
    }
  }

  async function forkDiscussion(messageId: number, label: string, userInput: string) {
    if (!currentId.value) return null
    const res = await axios.post(`/api/discussion/${currentId.value}/fork`, {
      message_id: messageId,
      label,
      user_input: userInput,
    })
    return res.data.code === 200 ? res.data.data : null
  }

  async function exportDiscussion(id: number) {
    const res = await axios.post(`/api/discussion/${id}/export`)
    return res.data.code === 200 ? res.data.data : null
  }

  return {
    currentId,
    isRunning,
    currentRound,
    totalRounds,
    activeSpeaker,
    participants,
    messages,
    sortedMessages,
    messagesByRound,
    reset,
    startDiscussion,
    stopDiscussion,
    loadDiscussion,
    sendUserMessage,
    forkDiscussion,
    exportDiscussion,
  }
})
