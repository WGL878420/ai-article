<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marked } from 'marked'
import axios from 'axios'
import { Save, Send, ArrowLeft, Bold, Italic, Heading1, List, Quote, Code2, Link2, ShieldAlert, Wand2, Sparkles, PanelRightOpen, PanelRightClose } from 'lucide-vue-next'
import HumanizePanel from '../components/write/HumanizePanel.vue'

const route = useRoute()
const router = useRouter()
const content = ref('')
const title = ref('')
const articleId = ref<number | null>(null)
const saved = ref(false)

// Scroll sync
const editorRef = ref<HTMLTextAreaElement | null>(null)
const previewRef = ref<HTMLDivElement | null>(null)
let syncing = false

function syncScroll(source: 'editor' | 'preview') {
  if (syncing) return
  syncing = true
  const editor = editorRef.value
  const preview = previewRef.value
  if (!editor || !preview) { syncing = false; return }

  const editorMax = editor.scrollHeight - editor.clientHeight
  const previewMax = preview.scrollHeight - preview.clientHeight

  if (source === 'editor') {
    const pct = editorMax > 0 ? editor.scrollTop / editorMax : 0
    preview.scrollTop = pct * previewMax
  } else {
    const pct = previewMax > 0 ? preview.scrollTop / previewMax : 0
    editor.scrollTop = pct * editorMax
  }

  requestAnimationFrame(() => { syncing = false })
}

// Header auto hide/show on scroll
let lastScrollTop = 0
let lastToggleAt = 0
const headerVisible = ref(true)
let scrollTimer: ReturnType<typeof setTimeout> | null = null

function onEditorScroll() {
  const el = editorRef.value
  if (!el) return
  const st = el.scrollTop
  const delta = st - lastScrollTop
  lastScrollTop = st

  // Ignore tiny scroll changes and boundary noise
  const nearBottom = el.scrollHeight - el.clientHeight - st < 30
  if (Math.abs(delta) < 8 || nearBottom) {
    if (scrollTimer) clearTimeout(scrollTimer)
    scrollTimer = setTimeout(() => { headerVisible.value = true }, 300)
    return
  }

  const now = Date.now()
  if (now - lastToggleAt < 400) {
    // Still allow show-on-scroll-up immediately
    if (delta < 0 && !headerVisible.value) {
      headerVisible.value = true
      lastToggleAt = now
    }
    if (scrollTimer) clearTimeout(scrollTimer)
    scrollTimer = setTimeout(() => { headerVisible.value = true }, 300)
    return
  }

  if (delta > 0 && st > 50 && headerVisible.value) {
    headerVisible.value = false
    lastToggleAt = now
  } else if (delta < 0 && !headerVisible.value) {
    headerVisible.value = true
    lastToggleAt = now
  }

  if (scrollTimer) clearTimeout(scrollTimer)
  scrollTimer = setTimeout(() => { headerVisible.value = true }, 300)
}

const renderedHtml = computed(() => {
  try { return marked(content.value || '# 开始写作\n\n在这里输入内容或粘贴 Markdown...') as string }
  catch { return content.value }
})

const wordCount = computed(() => content.value.replace(/\s/g, '').length)
const paraCount = computed(() => content.value.split('\n\n').filter(p => p.trim()).length)
const readTime = computed(() => Math.max(1, Math.round(wordCount.value / 300)))

onMounted(async () => {
  if (route.params.id) {
    try {
      const res = await axios.get(`/api/articles/${route.params.id}`)
      title.value = res.data.data.title
      content.value = res.data.data.content || ''
      articleId.value = res.data.data.id
    } catch { /* offline */ }
  }
  const draft = localStorage.getItem('editor-draft')
  if (draft && !content.value) {
    try { const d = JSON.parse(draft); title.value = d.title || ''; content.value = d.content || '' } catch { /* ignore */ }
  }
  setInterval(() => {
    localStorage.setItem('editor-draft', JSON.stringify({ title: title.value, content: content.value }))
    saved.value = true
    setTimeout(() => saved.value = false, 2000)
  }, 30000)
})

async function saveToServer() {
  try {
    if (articleId.value) {
      await axios.put(`/api/articles/${articleId.value}`, { title: title.value, content: content.value })
    } else {
      const res = await axios.post('/api/articles', { title: title.value || '未命名文章', content: content.value })
      articleId.value = res.data.data.id
    }
    saved.value = true
    setTimeout(() => saved.value = false, 2000)
    localStorage.removeItem('editor-draft')
  } catch { /* offline */ }
}

function insertAtCursor(text: string) { content.value += text }

// Sensitive word check
interface SensitiveMatch { word: string; index: number; length: number }
const checkingSensitive = ref(false)
const sensitiveMatches = ref<SensitiveMatch[]>([])
const fixingSensitive = ref(false)
const sensitiveMsg = ref('')

async function checkSensitive() {
  if (!content.value.trim()) return
  checkingSensitive.value = true
  sensitiveMatches.value = []
  sensitiveMsg.value = ''
  try {
    const res = await axios.post('/api/sensitive/check', { text: content.value })
    sensitiveMatches.value = res.data.data.words || []
    sensitiveMsg.value = sensitiveMatches.value.length
      ? `检测到 ${sensitiveMatches.value.length} 处敏感词`
      : '未检测到敏感词'
  } catch (e: any) {
    sensitiveMsg.value = e?.response?.data?.message || '检查失败'
  }
  checkingSensitive.value = false
}

async function autoFix() {
  if (!content.value.trim() || !sensitiveMatches.value.length) return
  fixingSensitive.value = true
  try {
    const res = await axios.post('/api/sensitive/auto-fix', { text: content.value })
    content.value = res.data.data.text
    sensitiveMsg.value = res.data.data.message || '修复完成'
    sensitiveMatches.value = []
  } catch (e: any) {
    sensitiveMsg.value = e?.response?.data?.message || '修复失败'
  }
  fixingSensitive.value = false
}

// Context text around a match
function matchContext(match: SensitiveMatch): string {
  const start = Math.max(0, match.index - 12)
  const end = Math.min(content.value.length, match.index + match.length + 12)
  const before = content.value.slice(start, match.index)
  const word = content.value.slice(match.index, match.index + match.length)
  const after = content.value.slice(match.index + match.length, end)
  return `${before}«${word}»${after}`
}

// Humanize panel
const showHumanize = ref(false)
function applyHumanized(text: string) {
  content.value = text
  showHumanize.value = false
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Top bar + Toolbar (auto hide on scroll down) -->
    <div class="transition-all duration-300 ease-out overflow-hidden" :class="headerVisible ? 'max-h-28 opacity-100 mb-2' : 'max-h-0 opacity-0'">
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-3 flex-1">
        <button class="text-hint hover:text-body transition-colors" @click="router.back()">
          <ArrowLeft class="h-5 w-5" />
        </button>
        <input
          v-model="title"
          type="text"
          placeholder="文章标题..."
          class="font-display text-2xl font-bold border-none outline-none bg-transparent flex-1 placeholder:text-gray-300 dark:placeholder:text-gray-600 text-title"
        />
      </div>
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-3 text-xs text-hint">
          <span>{{ wordCount }} 字</span>
          <span>{{ paraCount }} 段</span>
          <span>{{ readTime }}min</span>
          <span v-if="saved" class="text-green-500 font-medium">已保存</span>
        </div>
        <button class="btn btn-secondary" @click="saveToServer">
          <Save class="h-4 w-4" />保存
        </button>
        <button class="btn btn-primary" @click="async () => { await saveToServer(); if (articleId) router.push(`/articles/${articleId}`) }">
          <Send class="h-4 w-4" />发布
        </button>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="flex items-center gap-0.5 mb-2 px-2 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex-shrink-0 border border-divider">
      <button class="btn-ghost rounded-lg p-1.5" title="粗体" @click="insertAtCursor('**粗体**')"><Bold class="h-3.5 w-3.5" /></button>
      <button class="btn-ghost rounded-lg p-1.5" title="斜体" @click="insertAtCursor('*斜体*')"><Italic class="h-3.5 w-3.5" /></button>
      <span class="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
      <button class="btn-ghost rounded-lg p-1.5" title="标题" @click="insertAtCursor('\n## 标题\n')"><Heading1 class="h-3.5 w-3.5" /></button>
      <span class="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
      <button class="btn-ghost rounded-lg p-1.5" title="列表" @click="insertAtCursor('\n- 列表项')"><List class="h-3.5 w-3.5" /></button>
      <button class="btn-ghost rounded-lg p-1.5" title="引用" @click="insertAtCursor('\n> 引用文字\n')"><Quote class="h-3.5 w-3.5" /></button>
      <span class="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
      <button class="btn-ghost rounded-lg p-1.5" title="代码块" @click="insertAtCursor('\n```\n// code\n```\n')"><Code2 class="h-3.5 w-3.5" /></button>
      <button class="btn-ghost rounded-lg p-1.5" title="链接" @click="insertAtCursor('[链接文字](https://)')"><Link2 class="h-3.5 w-3.5" /></button>
      <span class="flex-1" />
      <button
        class="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors flex items-center gap-1"
        :class="sensitiveMatches.length ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' : 'text-hint hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10'"
        :disabled="checkingSensitive"
        @click="checkSensitive"
      >
        <ShieldAlert class="h-3.5 w-3.5" />
        {{ checkingSensitive ? '检查中...' : '敏感词' }}
      </button>
      <button
        v-if="sensitiveMatches.length"
        class="rounded-lg px-2.5 py-1.5 text-xs font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 transition-colors flex items-center gap-1"
        :disabled="fixingSensitive"
        @click="autoFix"
      >
        <Wand2 class="h-3.5 w-3.5" />
        {{ fixingSensitive ? '修复中...' : 'AI 修复' }}
      </button>
      <button
        class="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors flex items-center gap-1"
        :class="showHumanize ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'text-hint hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/10'"
        @click="showHumanize = !showHumanize"
      >
        <Sparkles class="h-3.5 w-3.5" />
        去 AI 味 / 润色
      </button>
    </div>

    <!-- Sensitive word results -->
    <div
      v-if="sensitiveMatches.length || sensitiveMsg"
      class="mb-2 rounded-lg border px-4 py-3 text-sm transition-all"
      :class="sensitiveMatches.length ? 'border-red-300 bg-red-50 dark:bg-red-900/10 dark:border-red-800' : 'border-green-300 bg-green-50 dark:bg-green-900/10 dark:border-green-800'"
    >
      <div class="flex items-center justify-between mb-2">
        <span class="font-medium" :class="sensitiveMatches.length ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400'">{{ sensitiveMsg }}</span>
        <button v-if="sensitiveMatches.length" class="text-xs text-hint hover:text-body" @click="sensitiveMatches = []; sensitiveMsg = ''">✕ 关闭</button>
      </div>
      <div v-if="sensitiveMatches.length" class="space-y-1 max-h-40 overflow-y-auto">
        <div
          v-for="(m, i) in sensitiveMatches"
          :key="i"
          class="text-xs font-mono bg-white dark:bg-gray-800 rounded px-2 py-1 border border-gray-200 dark:border-gray-700"
        >
          <span class="text-red-600 dark:text-red-400 font-semibold">{{ m.word }}</span>
          <span class="text-hint ml-2">{{ matchContext(m) }}</span>
        </div>
      </div>
    </div>
    </div>

    <!-- Editor/Preview + Humanize Panel -->
    <div class="flex gap-3 flex-1 min-h-0">
      <div class="flex-1 flex flex-col min-h-0" :class="showHumanize ? 'max-w-[40%]' : ''">
        <textarea
          ref="editorRef"
          v-model="content"
          class="flex-1 w-full rounded-2xl bg-white dark:bg-gray-900 p-6 font-mono text-sm leading-relaxed resize-none focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
          placeholder="开始写作..."
          @scroll="syncScroll('editor'); onEditorScroll()"
        />
      </div>
      <div v-if="!showHumanize" class="flex-1 min-h-0 overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div ref="previewRef" class="h-full overflow-y-auto hide-scrollbar p-8" @scroll="syncScroll('preview')">
          <div class="prose-preview" v-html="renderedHtml" />
        </div>
      </div>
      <div v-if="showHumanize" class="flex-1 min-h-0 overflow-y-auto">
        <HumanizePanel :text="content" @apply="applyHumanized" />
      </div>
    </div>
  </div>
</template>
