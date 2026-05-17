<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { Pen, Trash2, Search, Copy, Check, Sparkles, Loader2, Music } from 'lucide-vue-next'
import { useRouter } from 'vue-router'

interface LyricsItem {
  id: number
  prompt: string
  lyrics_content: string
  mode: string
  provider: string
  model_name: string
  article_id: number | null
  createdAt: string
}

const lyrics = ref<LyricsItem[]>([])
const loading = ref(true)
const searchQuery = ref('')
const generating = ref(false)
const generateForm = ref({ prompt: '', mode: 'write_full_song' })
const generateError = ref('')
const expanded = ref<Set<number>>(new Set())
const copied = ref<number | null>(null)
const router = useRouter()

const filtered = computed(() => {
  if (!searchQuery.value) return lyrics.value
  const q = searchQuery.value.toLowerCase()
  return lyrics.value.filter(l => l.prompt.includes(q) || l.lyrics_content.includes(q))
})

onMounted(fetchLyrics)

async function fetchLyrics() {
  try {
    const res = await axios.get('/api/lyrics?pageSize=200')
    lyrics.value = res.data.data?.list || []
  } catch { /* offline */ }
  loading.value = false
}

async function generate() {
  if (!generateForm.value.prompt.trim()) return
  generateError.value = ''
  generating.value = true
  try {
    const res = await axios.post('/api/lyrics/generate', generateForm.value)
    lyrics.value.unshift(res.data.data)
    generateForm.value.prompt = ''
  } catch (e: any) {
    generateError.value = e?.response?.data?.message || e.message || '生成失败'
  } finally {
    generating.value = false
  }
}

async function remove(id: number) {
  if (!confirm('确定删除这条歌词？')) return
  try {
    await axios.delete(`/api/lyrics/${id}`)
    lyrics.value = lyrics.value.filter(l => l.id !== id)
    expanded.value.delete(id)
  } catch { /* offline */ }
}

function toggleExpand(id: number) {
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
  expanded.value = new Set(expanded.value)
}

async function copyText(text: string, id: number) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = id
    setTimeout(() => copied.value = null, 2000)
  } catch { /* fallback */ }
}

function formatDate(d: string) {
  try { return new Date(d).toLocaleString('zh-CN') }
  catch { return d }
}

const modeLabels: Record<string, string> = {
  write_full_song: '完整歌曲',
  write_verse: '写主歌',
  write_chorus: '写副歌',
  continue_song: '续写',
}

function goMusic() {
  router.push('/music')
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Pen class="h-6 w-6 text-rose-500" />
        <h1 class="font-display text-2xl font-bold text-title">歌词管理</h1>
        <span class="text-sm text-hint">({{ lyrics.length }} 首)</span>
      </div>
      <button
        class="btn bg-cyan-600 text-white hover:bg-cyan-500 px-3 py-1.5"
        @click="goMusic"
      >
        <Music class="h-4 w-4" />音乐管理
      </button>
    </div>

    <!-- Generate form -->
    <div class="card border border-divider p-5">
      <h2 class="font-display text-base font-semibold text-title mb-4 flex items-center gap-2">
        <Sparkles class="h-4 w-4 text-rose-500" />生成歌词
      </h2>
      <div class="flex items-end gap-3">
        <div class="flex-1">
          <label class="mb-1.5 block text-sm font-medium text-body">创作提示</label>
          <input
            v-model="generateForm.prompt"
            class="input"
            placeholder="如：一首关于夏日海边的轻快情歌"
            @keydown.enter="generate"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-body">生成模式</label>
          <select v-model="generateForm.mode" class="input">
            <option value="write_full_song">完整歌曲</option>
            <option value="write_verse">写主歌</option>
            <option value="write_chorus">写副歌</option>
            <option value="continue_song">续写</option>
          </select>
        </div>
        <button
          class="btn bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-50"
          :disabled="generating || !generateForm.prompt.trim()"
          @click="generate"
        >
          <Loader2 v-if="generating" class="h-4 w-4 animate-spin" />
          <Sparkles v-else class="h-4 w-4" />
          {{ generating ? '生成中...' : '生成' }}
        </button>
      </div>
      <p v-if="generateError" class="mt-3 text-sm text-red-500">{{ generateError }}</p>
    </div>

    <!-- Search -->
    <div class="flex items-center gap-3">
      <div class="relative flex-1 max-w-sm">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
        <input v-model="searchQuery" class="input pl-9" placeholder="搜索歌词..." />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-3">
      <div v-for="i in 5" :key="i" class="h-20 skeleton" />
    </div>

    <!-- Lyrics list -->
    <div v-else-if="filtered.length" class="space-y-3">
      <div
        v-for="item in filtered"
        :key="item.id"
        class="card card-hover border border-divider overflow-hidden"
      >
        <!-- Header -->
        <div class="flex items-center justify-between px-4 py-3 cursor-pointer" @click="toggleExpand(item.id)">
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-title truncate">{{ item.prompt }}</p>
            <div class="flex items-center gap-2 mt-1">
              <span class="tag bg-rose-100 text-rose-700">{{ modeLabels[item.mode] || item.mode }}</span>
              <span class="text-xs text-hint">{{ item.provider }} · {{ formatDate(item.createdAt) }}</span>
            </div>
          </div>
          <div class="flex items-center gap-1 ml-3">
            <button
              class="rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors"
              :title="copied === item.id ? '已复制' : '复制歌词'"
              @click.stop="copyText(item.lyrics_content, item.id)"
            >
              <Check v-if="copied === item.id" class="h-3.5 w-3.5 text-green-500" />
              <Copy v-else class="h-3.5 w-3.5" />
            </button>
            <button class="rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors" title="删除" @click.stop="remove(item.id)">
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <!-- Expanded lyrics content -->
        <div v-if="expanded.has(item.id)" class="px-4 pb-4 border-t border-divider">
          <pre class="mt-3 text-sm text-body leading-relaxed whitespace-pre-wrap font-sans">{{ item.lyrics_content }}</pre>
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="flex flex-col items-center py-20 text-center">
      <Pen class="mb-4 h-14 w-14 text-gray-200" />
      <p class="text-hint font-medium mb-1">暂无生成的歌词</p>
      <p class="text-sm text-hint">使用上方的「生成歌词」功能创建你的第一首歌词</p>
    </div>
  </div>
</template>
