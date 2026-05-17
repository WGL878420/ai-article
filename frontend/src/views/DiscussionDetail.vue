<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDiscussionStore } from '../stores/discussion'
import { ArrowLeft, StopCircle, GitFork, Download, Send, Brain, Loader2 } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const store = useDiscussionStore()

const userInput = ref('')
const sendingUserMsg = ref(false)
const errorMessage = ref('')

// Fork modal
const showForkModal = ref(false)
const forkMessageId = ref(0)
const forkLabel = ref('')
const forkInput = ref('')
const forkLoading = ref(false)

const agentColors = [
  'border-l-blue-500 bg-blue-50/50 dark:bg-blue-900/10',
  'border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10',
  'border-l-purple-500 bg-purple-50/50 dark:bg-purple-900/10',
  'border-l-orange-500 bg-orange-50/50 dark:bg-orange-900/10',
  'border-l-pink-500 bg-pink-50/50 dark:bg-pink-900/10',
  'border-l-cyan-500 bg-cyan-50/50 dark:bg-cyan-900/10',
  'border-l-teal-500 bg-teal-50/50 dark:bg-teal-900/10',
  'border-l-rose-500 bg-rose-50/50 dark:bg-rose-900/10',
]

const renderContent = computed(() => {
  const src = store.sortedMessages
  // Merge consecutive chunks from same agent in same round
  const merged: typeof src = []
  for (const msg of src) {
    const last = merged[merged.length - 1]
    if (last && last.participant_id === msg.participant_id && last.round === msg.round && !last.id) {
      last.content += msg.content
      if (msg.id) last.id = msg.id
      last.tokens += msg.tokens
    } else {
      merged.push({ ...msg })
    }
  }
  return merged
})

onMounted(async () => {
  const id = Number(route.params.id)
  const query = route.query

  if (query.topic) {
    // New discussion from query params
    try {
      await store.startDiscussion({
        title: query.title as string,
        topic: query.topic as string,
        constraints: query.constraints as string || undefined,
        participants: JSON.parse(query.participants as string || '[]'),
        max_rounds: Number(query.max_rounds) || 3,
        stop_by_consensus: query.stop_by_consensus === '1',
        output_template: (query.output_template as string) || '',
      })
    } catch (e: any) {
      errorMessage.value = e.message || '讨论启动失败'
    }
  } else if (id) {
    // Load existing discussion
    await store.loadDiscussion(id)
  }
})

onUnmounted(() => {
  if (store.isRunning) store.stopDiscussion()
})

async function sendUserMessage() {
  if (!userInput.value.trim()) return
  sendingUserMsg.value = true
  await store.sendUserMessage(userInput.value)
  userInput.value = ''
  sendingUserMsg.value = false
}

function openForkModal(messageId: number) {
  forkMessageId.value = messageId
  forkLabel.value = ''
  forkInput.value = ''
  showForkModal.value = true
}

async function doFork() {
  if (!forkLabel.value.trim()) return
  forkLoading.value = true
  const result = await store.forkDiscussion(forkMessageId.value, forkLabel.value, forkInput.value)
  forkLoading.value = false
  if (result) {
    showForkModal.value = false
    router.push(`/discussion/${result.id}`)
  }
}

async function handleExport() {
  if (!store.currentId) return
  const data = await store.exportDiscussion(store.currentId)
  if (data?.markdown) {
    const blob = new Blob([data.markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${data.title || 'discussion'}.md`
    a.click()
    URL.revokeObjectURL(url)
  }
}

function getAgentColor(index: number) {
  return agentColors[index % agentColors.length]
}

function getAgentIndex(pid: number | null) {
  return store.participants.findIndex(p => p.id === pid)
}
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- Header -->
    <div class="flex items-center gap-3 mb-4 sticky top-0 bg-canvas py-2 z-10">
      <button class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-hint" @click="router.push('/discussion')">
        <ArrowLeft class="h-5 w-5" />
      </button>
      <div class="flex-1 min-w-0">
        <h1 class="text-lg font-bold text-title truncate">
          {{ route.query.title || '讨论详情' }}
        </h1>
        <p v-if="store.isRunning || store.currentRound > 0" class="text-xs text-hint">
          {{ store.isRunning ? `第 ${store.currentRound}/${store.totalRounds} 轮` : `${store.currentRound} 轮已完成` }}
          <span v-if="store.activeSpeaker" class="text-primary-500">
            · {{ store.activeSpeaker.role_label }} 正在发言...
          </span>
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          v-if="store.currentId"
          class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-hint"
          title="查看讨论树"
          @click="router.push(`/discussion/${store.currentId}/tree`)"
        >
          <GitFork class="h-4 w-4" />
        </button>
        <button
          v-if="store.currentId"
          class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-hint"
          title="导出 Markdown"
          @click="handleExport"
        >
          <Download class="h-4 w-4" />
        </button>
        <button
          v-if="store.isRunning"
          class="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors"
          @click="store.stopDiscussion()"
        >
          <StopCircle class="h-3.5 w-3.5" />
          停止
        </button>
      </div>
    </div>

    <!-- Error -->
    <div v-if="errorMessage" class="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-lg mb-4">
      {{ errorMessage }}
    </div>

    <!-- Thinking indicator -->
    <div v-if="store.isRunning && !store.sortedMessages.length" class="flex items-center gap-3 text-sm text-hint py-12 justify-center">
      <Brain class="h-5 w-5 text-primary-500 animate-pulse" />
      正在准备讨论...
    </div>

    <!-- Messages -->
    <div class="space-y-4">
      <!-- Round separator -->
      <template v-for="[round, msgs] in Array.from(renderContent.reduce((map, m) => {
        const list = map.get(m.round) || []
        list.push(m)
        map.set(m.round, list)
        return map
      }, new Map()))" :key="round">
        <div class="flex items-center gap-3 my-4">
          <div class="flex-1 h-px bg-divider" />
          <span class="text-xs font-medium text-hint flex-shrink-0">
            第 {{ round }} 轮
          </span>
          <div class="flex-1 h-px bg-divider" />
        </div>

        <div
          v-for="msg in msgs"
          :key="msg.id || `${msg.participant_id}-${msg.round}`"
          :class="msg.is_user_message ? '' : `border-l-2 ${getAgentColor(getAgentIndex(msg.participant_id))} rounded-lg p-4 mb-3`"
        >
          <!-- User message -->
          <div v-if="msg.is_user_message" class="flex justify-end mb-3">
            <div class="max-w-[80%] rounded-2xl rounded-br-md bg-primary-600 text-white px-4 py-2.5 text-sm">
              <p class="text-[10px] text-white/60 mb-0.5">👤 你</p>
              {{ msg.content }}
            </div>
          </div>

          <!-- Agent message -->
          <template v-else>
            <div class="flex items-center gap-2 mb-2">
              <span class="text-xs font-semibold text-body">{{ msg.role_label }}</span>
              <span class="text-[10px] text-hint">{{ msg.model_name }}</span>
              <span class="text-[10px] text-hint ml-auto">{{ msg.tokens }} tokens</span>
            </div>
            <div class="text-sm text-body leading-relaxed whitespace-pre-wrap">{{ msg.content }}</div>
            <div class="flex items-center gap-3 mt-3 pt-2 border-t border-divider">
              <button class="text-[10px] text-hint hover:text-body flex items-center gap-1" @click="openForkModal(msg.id)">
                <GitFork class="h-3 w-3" /> 分叉
              </button>
            </div>
          </template>
        </div>
      </template>
    </div>

    <!-- Loading spinner for running state -->
    <div v-if="store.isRunning && store.activeSpeaker" class="flex items-center gap-2 text-xs text-hint py-2 justify-center">
      <Loader2 class="h-3.5 w-3.5 animate-spin text-primary-500" />
      {{ store.activeSpeaker.role_label }} 正在思考...
    </div>

    <!-- User input -->
    <div class="mt-6 mb-8">
      <div class="flex gap-2">
        <input
          v-model="userInput"
          class="flex-1 px-3 py-2 rounded-lg border border-divider bg-card text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          placeholder="输入你的想法，发送给所有 AI..."
          :disabled="store.isRunning"
          @keydown.enter="sendUserMessage"
        />
        <button
          class="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center gap-1.5"
          :disabled="!userInput.trim() || sendingUserMsg"
          @click="sendUserMessage"
        >
          <Send class="h-4 w-4" />
        </button>
      </div>
    </div>
  </div>

  <!-- Fork Modal -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="showForkModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showForkModal = false" />
        <div class="relative w-full max-w-md rounded-2xl bg-card border border-divider shadow-2xl p-6">
          <h2 class="text-base font-semibold text-title mb-3 flex items-center gap-2">
            <GitFork class="h-4 w-4" /> 分叉讨论
          </h2>
          <p class="text-xs text-hint mb-4">从当前消息点创建新的讨论分支</p>
          <div class="space-y-3">
            <input v-model="forkLabel" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none" placeholder="分叉说明（如：纠正XX的错误观点）" />
            <textarea v-model="forkInput" rows="3" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none resize-none" placeholder="你想补充什么？（可选）" />
          </div>
          <div class="flex items-center justify-end gap-2 mt-4">
            <button class="rounded-lg px-4 py-2 text-sm text-hint hover:text-body" @click="showForkModal = false">取消</button>
            <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50" :disabled="!forkLabel.trim() || forkLoading" @click="doFork">
              {{ forkLoading ? '创建中...' : '创建分叉' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
