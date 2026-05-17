<script setup lang="ts">
import { ref, computed } from 'vue'
import axios from 'axios'
import { Sparkles, Wand2, Loader2, Copy, Check, ChevronDown, ChevronUp, Scan } from 'lucide-vue-next'

const props = defineProps<{
  text: string
  modelId?: number | null
}>()

const emit = defineEmits<{
  (e: 'apply', text: string): void
}>()

type TabType = 'humanize' | 'polish'
const activeTab = ref<TabType>('humanize')

// ── Humanize state ──
const genre = ref('blog')
const isDryRun = ref(false)
const styleSample = ref('')
const showAdvanced = ref(false)
const humanizeResult = ref('')
const humanizeLoading = ref(false)

const GENRES = [
  { value: 'blog', label: '公众号/自媒体' },
  { value: 'academic', label: '学术论文' },
  { value: 'news', label: '新闻稿' },
  { value: 'business', label: '商业报告' },
  { value: 'social', label: '社交/朋友圈' },
  { value: 'tech', label: '技术文档' },
  { value: 'creative', label: '品牌文案' },
]

async function runHumanize() {
  if (!props.text.trim()) return
  humanizeLoading.value = true
  humanizeResult.value = ''

  try {
    const resp = await fetch('/api/write/humanize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model_id: props.modelId || undefined,
        text: props.text,
        genre: genre.value,
        dry_run: isDryRun.value,
        style_sample: styleSample.value || undefined,
      }),
    })

    const reader = resp.body?.getReader()
    if (!reader) throw new Error('No reader')
    const decoder = new TextDecoder()

    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      const lines = decoder.decode(value).split('\n')
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'chunk') humanizeResult.value += data.content
          if (data.type === 'error') humanizeResult.value += `\n\n❌ ${data.error}`
        } catch { /* skip */ }
      }
    }
  } catch (err: any) {
    humanizeResult.value = `❌ 请求失败: ${err.message}`
  }
  humanizeLoading.value = false
}

// ── Polish state ──
const selectedDimensions = ref<string[]>([])
const customInstruction = ref('')
const polishResult = ref('')
const polishLoading = ref(false)

const DIMENSIONS = [
  { value: 'tone_formal', label: '正式化', group: '语气' },
  { value: 'tone_casual', label: '口语化', group: '语气' },
  { value: 'emotion_warm', label: '温暖亲近', group: '情感' },
  { value: 'emotion_sharp', label: '锐利有态度', group: '情感' },
  { value: 'structure_compact', label: '精简压缩', group: '结构' },
  { value: 'structure_expand', label: '充分展开', group: '结构' },
  { value: 'rhythm_varied', label: '节奏变化', group: '节奏' },
  { value: 'detail_concrete', label: '具体化', group: '细节' },
  { value: 'audience_expert', label: '专业受众', group: '受众' },
  { value: 'audience_general', label: '大众受众', group: '受众' },
]

function toggleDimension(d: string) {
  const idx = selectedDimensions.value.indexOf(d)
  if (idx >= 0) selectedDimensions.value.splice(idx, 1)
  else selectedDimensions.value.push(d)
}

async function runPolish() {
  if (!props.text.trim()) return
  polishLoading.value = true
  polishResult.value = ''

  try {
    const resp = await fetch('/api/write/polish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model_id: props.modelId || undefined,
        text: props.text,
        dimensions: selectedDimensions.value,
        custom_instruction: customInstruction.value || undefined,
      }),
    })

    const reader = resp.body?.getReader()
    if (!reader) throw new Error('No reader')
    const decoder = new TextDecoder()

    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      const lines = decoder.decode(value).split('\n')
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'chunk') polishResult.value += data.content
          if (data.type === 'error') polishResult.value += `\n\n❌ ${data.error}`
        } catch { /* skip */ }
      }
    }
  } catch (err: any) {
    polishResult.value = `❌ 请求失败: ${err.message}`
  }
  polishLoading.value = false
}

// ── Shared ──
const copied = ref(false)
const currentResult = computed(() => activeTab.value === 'humanize' ? humanizeResult.value : polishResult.value)
const isLoading = computed(() => activeTab.value === 'humanize' ? humanizeLoading.value : polishLoading.value)

const ARTICLE_END_MARKERS = ['<!-- ARTICLE_END -->', '<!-- REPORT_START -->']
const REPORT_HEADING_RE = /\n(?:\*{2})?打磨报告(?:\*{2})?/

function splitResult(raw: string): { article: string; report: string } {
  if (!raw) return { article: '', report: '' }

  for (const marker of ARTICLE_END_MARKERS) {
    const idx = raw.indexOf(marker)
    if (idx > 0) {
      return {
        article: raw.substring(0, idx).trim(),
        report: raw.substring(idx + marker.length).trim(),
      }
    }
  }

  const headingMatch = REPORT_HEADING_RE.exec(raw)
  if (headingMatch && headingMatch.index > raw.length * 0.3) {
    return {
      article: raw.substring(0, headingMatch.index).trim(),
      report: raw.substring(headingMatch.index).trim(),
    }
  }

  const fallbackIdx = raw.lastIndexOf('\n---')
  if (fallbackIdx > raw.length * 0.3) {
    return {
      article: raw.substring(0, fallbackIdx).trim(),
      report: raw.substring(fallbackIdx + 4).trim(),
    }
  }

  return { article: raw.trim(), report: '' }
}

const articlePart = computed(() => splitResult(currentResult.value).article)
const reportPart = computed(() => splitResult(currentResult.value).report)

const showReport = ref(false)

function copyResult() {
  if (!articlePart.value) return
  navigator.clipboard.writeText(articlePart.value)
  copied.value = true
  setTimeout(() => copied.value = false, 2000)
}

function applyResult() {
  if (!articlePart.value) return
  emit('apply', articlePart.value)
}
</script>

<template>
  <div class="rounded-2xl border border-divider bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
    <!-- Tab header -->
    <div class="flex border-b border-divider">
      <button
        class="flex-1 py-3 px-4 text-sm font-medium transition-colors flex items-center justify-center gap-2"
        :class="activeTab === 'humanize' ? 'text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-900/10 border-b-2 border-primary-500' : 'text-hint hover:text-body'"
        @click="activeTab = 'humanize'"
      >
        <Wand2 class="h-4 w-4" />
        去 AI 味
      </button>
      <button
        class="flex-1 py-3 px-4 text-sm font-medium transition-colors flex items-center justify-center gap-2"
        :class="activeTab === 'polish' ? 'text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-900/10 border-b-2 border-primary-500' : 'text-hint hover:text-body'"
        @click="activeTab = 'polish'"
      >
        <Sparkles class="h-4 w-4" />
        维度润色
      </button>
    </div>

    <div class="p-4 space-y-4">
      <!-- Humanize controls -->
      <template v-if="activeTab === 'humanize'">
        <div class="flex items-center gap-3 flex-wrap">
          <select v-model="genre" class="text-sm rounded-lg border border-divider bg-transparent px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary-500/20">
            <option v-for="g in GENRES" :key="g.value" :value="g.value">{{ g.label }}</option>
          </select>
          <label class="flex items-center gap-1.5 text-sm text-body cursor-pointer">
            <input type="checkbox" v-model="isDryRun" class="rounded border-gray-300 text-primary-600 focus:ring-primary-500/20" />
            仅诊断
          </label>
          <button
            class="text-xs text-hint hover:text-body flex items-center gap-1"
            @click="showAdvanced = !showAdvanced"
          >
            高级选项
            <ChevronDown v-if="!showAdvanced" class="h-3 w-3" />
            <ChevronUp v-else class="h-3 w-3" />
          </button>
        </div>
        <div v-if="showAdvanced" class="space-y-2">
          <label class="block text-xs text-hint">风格样本（可选，粘贴您自己的写作片段）</label>
          <textarea
            v-model="styleSample"
            rows="3"
            class="w-full text-sm rounded-lg border border-divider bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500/20 resize-none"
            placeholder="粘贴一段您自己写的文字，AI 会模仿您的风格..."
          />
        </div>
        <button
          class="btn btn-primary w-full flex items-center justify-center gap-2"
          :disabled="!text.trim() || humanizeLoading"
          @click="runHumanize"
        >
          <Loader2 v-if="humanizeLoading" class="h-4 w-4 animate-spin" />
          <Scan v-else class="h-4 w-4" />
          {{ humanizeLoading ? '处理中...' : isDryRun ? 'AI 味诊断' : '开始去 AI 味' }}
        </button>
      </template>

      <!-- Polish controls -->
      <template v-else>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="d in DIMENSIONS"
            :key="d.value"
            class="text-xs px-3 py-1.5 rounded-full border transition-colors"
            :class="selectedDimensions.includes(d.value)
              ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300'
              : 'border-divider text-hint hover:text-body hover:border-gray-400'"
            @click="toggleDimension(d.value)"
          >
            {{ d.label }}
          </button>
        </div>
        <textarea
          v-model="customInstruction"
          rows="2"
          class="w-full text-sm rounded-lg border border-divider bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500/20 resize-none"
          placeholder="自定义指令（可选）..."
        />
        <button
          class="btn btn-primary w-full flex items-center justify-center gap-2"
          :disabled="!text.trim() || polishLoading"
          @click="runPolish"
        >
          <Loader2 v-if="polishLoading" class="h-4 w-4 animate-spin" />
          <Sparkles v-else class="h-4 w-4" />
          {{ polishLoading ? '润色中...' : '开始润色' }}
        </button>
      </template>

      <!-- Result: Article part -->
      <div v-if="currentResult" class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-body">{{ activeTab === 'humanize' ? (isDryRun ? '诊断结果' : '改写正文') : '润色结果' }}</span>
          <div class="flex items-center gap-2">
            <button class="text-xs text-hint hover:text-body flex items-center gap-1" @click="copyResult">
              <Check v-if="copied" class="h-3 w-3 text-green-500" />
              <Copy v-else class="h-3 w-3" />
              {{ copied ? '已复制' : '复制' }}
            </button>
            <button
              v-if="!isDryRun || activeTab === 'polish'"
              class="text-xs px-2.5 py-1 rounded-md bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/30 font-medium transition-colors"
              @click="applyResult"
            >
              应用到编辑器
            </button>
          </div>
        </div>
        <div class="max-h-60 overflow-y-auto rounded-lg bg-gray-50 dark:bg-gray-800/50 p-4 text-sm leading-relaxed whitespace-pre-wrap border border-divider">
          {{ articlePart }}
        </div>

        <!-- Report part (collapsible) -->
        <div v-if="reportPart" class="border border-amber-200 dark:border-amber-800 rounded-lg overflow-hidden">
          <button
            class="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors"
            @click="showReport = !showReport"
          >
            <span class="flex items-center gap-1.5">
              <Scan class="h-3.5 w-3.5" />
              打磨报告
            </span>
            <ChevronDown v-if="!showReport" class="h-3.5 w-3.5" />
            <ChevronUp v-else class="h-3.5 w-3.5" />
          </button>
          <div v-if="showReport" class="max-h-60 overflow-y-auto p-4 text-xs leading-relaxed whitespace-pre-wrap bg-amber-50/50 dark:bg-amber-900/10 text-body">
            {{ reportPart }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
