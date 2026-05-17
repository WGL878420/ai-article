<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useWizardStore } from '../../stores/wizard'
import { ArrowRight, RefreshCw, Brain, Square } from 'lucide-vue-next'

const wizard = useWizardStore()
const loading = ref(false)
const thinking = ref('')
const error = ref('')
const abortController = ref<AbortController | null>(null)

async function generateOutline() {
  error.value = ''
  loading.value = true
  thinking.value = 'AI 正在分析主题，构思大纲结构...'
  wizard.outline = ''
  const controller = new AbortController()
  abortController.value = controller

  try {
    const res = await fetch('/api/write/outline', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model_id: wizard.selectedModelId,
        topic: wizard.topic,
        article_type_id: wizard.articleType ? Number(wizard.articleType) : undefined,
      }),
      signal: controller.signal,
    })

    if (!res.ok) {
      const errText = await res.text()
      try { error.value = JSON.parse(errText).message || '请求失败' } catch { error.value = '服务器错误: ' + res.status }
      loading.value = false
      thinking.value = ''
      return
    }

    const reader = res.body?.getReader()
    if (!reader) { loading.value = false; thinking.value = ''; return }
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
            const data = JSON.parse(line.slice(6))
            if (data.type === 'thinking' && data.message) thinking.value = data.message
            if (data.type === 'chunk' && data.content) { wizard.outline += data.content; thinking.value = 'AI 正在生成大纲...' }
            if (data.type === 'done') { thinking.value = ''; loading.value = false }
            if (data.type === 'error') { error.value = data.error || '生成失败'; loading.value = false; thinking.value = '' }
          } catch { /* skip */ }
        }
      }
    }
  } catch (err: any) {
    if (err.name !== 'AbortError') error.value = err.message || '网络错误'
  }
  loading.value = false
  thinking.value = ''
  abortController.value = null
}

function stopGenerate() {
  abortController.value?.abort()
  loading.value = false
  thinking.value = ''
}

onMounted(() => { generateOutline() })
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Selected topic -->
    <div v-if="wizard.topic" class="flex items-start gap-2 mb-4 px-3 py-2.5 rounded-lg bg-primary-50/50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/50 flex-shrink-0">
      <span class="text-xs font-medium text-primary-600 dark:text-primary-400 whitespace-nowrap mt-0.5">写作主题</span>
      <span class="text-sm text-title font-medium">{{ wizard.topic }}</span>
    </div>

    <!-- Status bar: thinking/error only -->
    <div v-if="thinking || error" class="flex items-center gap-3 mb-3 flex-shrink-0">
      <div v-if="thinking" class="flex items-center gap-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 px-3 py-1.5 text-xs text-purple-700 dark:text-purple-400">
        <Brain class="h-3.5 w-3.5 animate-pulse" /> {{ thinking }}
      </div>
      <div v-if="error" class="flex-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-600 flex items-center justify-between">
        <span>{{ error }}</span>
        <button class="text-red-400 hover:text-red-600 ml-2" @click="error = ''">✕</button>
      </div>
    </div>

    <!-- Actions teleported to top row -->
    <Teleport to="#step-actions" defer>
      <button
        v-if="!loading"
        class="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 h-8 text-xs text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex-shrink-0"
        @click="generateOutline"
      >
        <RefreshCw class="h-3 w-3" /> 重新生成
      </button>
      <button
        v-else
        class="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 h-8 text-xs font-medium text-white hover:bg-red-400 transition-all flex-shrink-0"
        @click="stopGenerate"
      >
        <Square class="h-3 w-3" /> 停止
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 h-8 text-xs font-medium text-white hover:bg-primary-500 active:scale-[0.98] transition-all flex-shrink-0"
        :disabled="!wizard.outline"
        @click="wizard.nextStep()"
      >
        开始写作 <ArrowRight class="h-3.5 w-3.5" />
      </button>
    </Teleport>

    <div v-if="loading && !wizard.outline" class="animate-pulse space-y-3 py-4 flex-1">
      <div class="h-5 w-3/4 rounded bg-gray-200" />
      <div class="h-4 w-1/2 rounded bg-gray-100" />
      <div class="h-4 w-2/3 rounded bg-gray-100" />
      <div class="h-4 w-1/2 rounded bg-gray-100" />
    </div>

    <textarea
      v-if="wizard.outline || !loading"
      v-model="wizard.outline"
      class="flex-1 w-full rounded-lg border border-divider p-4 font-mono text-sm leading-relaxed focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none resize-none"
      placeholder="AI 正在生成大纲..."
    />
  </div>
</template>
