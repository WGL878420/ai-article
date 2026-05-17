<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import axios from 'axios'
import { Music, Trash2, Search, Copy, Check, Sparkles, Loader2, Play, Pause, SkipBack, SkipForward, Repeat, Volume2, Pen, Download } from 'lucide-vue-next'
import { useRouter } from 'vue-router'

interface MusicItem {
  id: number
  prompt: string
  lyrics: string | null
  audio_url: string | null
  provider: string
  model_name: string
  article_id: number | null
  audio_sample_rate: number
  audio_bitrate: number
  audio_format: string
  duration: number | null
  status: 'pending' | 'completed' | 'failed'
  error_message: string | null
  createdAt: string
}

const musicList = ref<MusicItem[]>([])
const loading = ref(true)
const searchQuery = ref('')
const generating = ref(false)
const generateForm = ref({ prompt: '', lyrics: '' })
const generateError = ref('')
const router = useRouter()

// Player state
const audioRef = ref<HTMLAudioElement | null>(null)
const currentTrack = ref<MusicItem | null>(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(1)
const loopMode = ref<'none' | 'one' | 'all'>('none')

const filtered = computed(() => {
  if (!searchQuery.value) return musicList.value
  const q = searchQuery.value.toLowerCase()
  return musicList.value.filter(m => m.prompt.includes(q) || (m.lyrics || '').includes(q))
})

onMounted(fetchMusic)

async function fetchMusic() {
  try {
    const res = await axios.get('/api/music?pageSize=200')
    musicList.value = res.data.data?.list || []
  } catch { /* offline */ }
  loading.value = false
}

async function generate() {
  if (!generateForm.value.prompt.trim()) return
  generateError.value = ''
  generating.value = true
  try {
    const res = await axios.post('/api/music/generate', generateForm.value)
    musicList.value.unshift(res.data.data)
    generateForm.value.prompt = ''
    generateForm.value.lyrics = ''
  } catch (e: any) {
    generateError.value = e?.response?.data?.message || e.message || '生成失败'
  } finally {
    generating.value = false
  }
}

async function remove(id: number) {
  if (!confirm('确定删除这条音乐？')) return
  try {
    await axios.delete(`/api/music/${id}`)
    if (currentTrack.value?.id === id) stopPlayback()
    musicList.value = musicList.value.filter(m => m.id !== id)
  } catch { /* offline */ }
}

function formatDate(d: string) {
  try { return new Date(d).toLocaleString('zh-CN') }
  catch { return d }
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

// Player controls
function playTrack(track: MusicItem) {
  if (!track.audio_url) return
  currentTrack.value = track

  // Create or reuse audio element
  if (!audioRef.value) {
    audioRef.value = new Audio()
    audioRef.value.addEventListener('timeupdate', () => {
      currentTime.value = audioRef.value?.currentTime || 0
    })
    audioRef.value.addEventListener('loadedmetadata', () => {
      duration.value = audioRef.value?.duration || 0
    })
    audioRef.value.addEventListener('ended', () => {
      if (loopMode.value === 'one') {
        if (audioRef.value) { audioRef.value.currentTime = 0; audioRef.value.play() }
      } else if (loopMode.value === 'all') {
        playNext()
      } else {
        isPlaying.value = false
      }
    })
    audioRef.value.addEventListener('play', () => { isPlaying.value = true })
    audioRef.value.addEventListener('pause', () => { isPlaying.value = false })
  }

  audioRef.value.src = track.audio_url
  audioRef.value.volume = volume.value
  audioRef.value.play()
}

function togglePlay() {
  if (!audioRef.value) return
  if (isPlaying.value) {
    audioRef.value.pause()
  } else {
    audioRef.value.play()
  }
}

function stopPlayback() {
  if (audioRef.value) {
    audioRef.value.pause()
    audioRef.value.src = ''
  }
  currentTrack.value = null
  isPlaying.value = false
  currentTime.value = 0
  duration.value = 0
}

function playNext() {
  if (!currentTrack.value) return
  const completed = musicList.value.filter(m => m.audio_url && m.status === 'completed')
  const idx = completed.findIndex(m => m.id === currentTrack.value!.id)
  if (idx < completed.length - 1) {
    playTrack(completed[idx + 1])
  }
}

function playPrev() {
  if (!currentTrack.value) return
  const completed = musicList.value.filter(m => m.audio_url && m.status === 'completed')
  const idx = completed.findIndex(m => m.id === currentTrack.value!.id)
  if (idx > 0) {
    playTrack(completed[idx - 1])
  }
}

function seek(e: MouseEvent) {
  if (!audioRef.value || !duration.value) return
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const ratio = (e.clientX - rect.left) / rect.width
  audioRef.value.currentTime = ratio * duration.value
  currentTime.value = audioRef.value.currentTime
}

function setVolume(e: MouseEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  volume.value = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
  if (audioRef.value) audioRef.value.volume = volume.value
}

function toggleLoop() {
  if (loopMode.value === 'none') loopMode.value = 'one'
  else if (loopMode.value === 'one') loopMode.value = 'all'
  else loopMode.value = 'none'
}

function goLyrics() {
  router.push('/lyrics')
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Music class="h-6 w-6 text-cyan-500" />
        <h1 class="font-display text-2xl font-bold text-title">音乐管理</h1>
        <span class="text-sm text-hint">({{ musicList.length }} 首)</span>
      </div>
      <button
        class="btn bg-rose-600 text-white hover:bg-rose-500 px-3 py-1.5"
        @click="goLyrics"
      >
        <Pen class="h-4 w-4" />歌词管理
      </button>
    </div>

    <!-- Generate form -->
    <div class="card border border-divider p-5">
      <h2 class="font-display text-base font-semibold text-title mb-4 flex items-center gap-2">
        <Sparkles class="h-4 w-4 text-cyan-500" />生成音乐
      </h2>
      <div class="space-y-3">
        <div class="flex items-end gap-3">
          <div class="flex-1">
            <label class="mb-1.5 block text-sm font-medium text-body">音乐描述</label>
            <input
              v-model="generateForm.prompt"
              class="input"
              placeholder="如：独立民谣,忧郁,内省,独自漫步,咖啡馆"
              @keydown.enter="generate"
            />
          </div>
          <button
            class="btn bg-cyan-600 text-white hover:bg-cyan-500 disabled:opacity-50 flex-shrink-0"
            :disabled="generating || !generateForm.prompt.trim()"
            @click="generate"
          >
            <Loader2 v-if="generating" class="h-4 w-4 animate-spin" />
            <Sparkles v-else class="h-4 w-4" />
            {{ generating ? '生成中...' : '生成' }}
          </button>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-body">歌词 <span class="text-hint font-normal">(可选，填入歌词引导音乐风格)</span></label>
          <textarea
            v-model="generateForm.lyrics"
            rows="4"
            class="input font-mono"
            placeholder="[verse]&#10;街灯微亮晚风轻抚&#10;影子拉长独自漫步&#10;[chorus]&#10;推开木门香气弥漫"
          ></textarea>
        </div>
      </div>
      <p v-if="generateError" class="mt-3 text-sm text-red-500">{{ generateError }}</p>
    </div>

    <!-- Search -->
    <div class="flex items-center gap-3">
      <div class="relative flex-1 max-w-sm">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
        <input v-model="searchQuery" class="input pl-9" placeholder="搜索音乐..." />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-3">
      <div v-for="i in 5" :key="i" class="h-20 skeleton" />
    </div>

    <!-- Music list -->
    <div v-else-if="filtered.length" class="space-y-2">
      <div
        v-for="item in filtered"
        :key="item.id"
        class="flex items-center gap-3 card card-hover border border-divider px-4 py-3 cursor-pointer"
        :class="{ 'border-cyan-400 bg-cyan-50/50': currentTrack?.id === item.id }"
        @click="item.audio_url ? playTrack(item) : null"
      >
        <!-- Play button / status -->
        <div class="flex-shrink-0">
          <div
            v-if="item.status === 'completed' && item.audio_url"
            class="flex h-10 w-10 items-center justify-center rounded-full transition-colors"
            :class="currentTrack?.id === item.id && isPlaying ? 'bg-cyan-600 text-white' : 'bg-cyan-100 text-cyan-700 group-hover:bg-cyan-200'"
          >
            <Play v-if="currentTrack?.id !== item.id || !isPlaying" class="h-4 w-4 ml-0.5" />
            <Loader2 v-else class="h-4 w-4 animate-spin" />
          </div>
          <div v-else-if="item.status === 'failed'" class="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-500">
            <span class="text-xs font-bold">!</span>
          </div>
          <div v-else class="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-hint">
            <Loader2 class="h-4 w-4 animate-spin" />
          </div>
        </div>

        <!-- Info -->
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-title truncate">{{ item.prompt }}</p>
          <div class="flex items-center gap-2 mt-0.5">
            <span class="tag"
              :class="item.status === 'completed' ? 'tag-emerald' : item.status === 'failed' ? 'tag-red' : 'tag-amber'">
              {{ item.status === 'completed' ? '已完成' : item.status === 'failed' ? '失败' : '生成中' }}
            </span>
            <span class="text-xs text-hint">{{ item.provider }} · {{ item.audio_format?.toUpperCase() }} · {{ formatDate(item.createdAt) }}</span>
          </div>
          <p v-if="item.error_message" class="text-xs text-red-500 mt-0.5 truncate">{{ item.error_message }}</p>
        </div>

        <!-- Duration / actions -->
        <div class="flex items-center gap-1 flex-shrink-0">
          <span v-if="item.duration" class="text-xs text-hint mr-1">{{ formatTime(item.duration) }}</span>
          <button
            v-if="item.audio_url"
            class="rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors"
            title="下载"
            @click.stop
          >
            <a :href="item.audio_url" target="_blank" download class="flex">
              <Download class="h-3.5 w-3.5" />
            </a>
          </button>
          <button class="rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors" title="删除" @click.stop="remove(item.id)">
            <Trash2 class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="flex flex-col items-center py-20 text-center">
      <Music class="mb-4 h-14 w-14 text-gray-200" />
      <p class="text-hint font-medium mb-1">暂无生成的音乐</p>
      <p class="text-sm text-hint">使用上方的「生成音乐」功能创建你的第一首音乐</p>
    </div>

    <!-- ===== Bottom Player Bar ===== -->
    <transition name="slide-up">
      <div v-if="currentTrack" class="fixed bottom-0 inset-x-0 z-40 bg-card border-t border-divider shadow-2xl">
        <div class="max-w-5xl mx-auto flex items-center gap-4 px-6 py-3">
          <!-- Track info -->
          <div class="w-40 min-w-0 flex-shrink-0">
            <p class="text-sm font-medium text-title truncate">{{ currentTrack.prompt }}</p>
            <p class="text-xs text-hint truncate">{{ currentTrack.provider }} · {{ currentTrack.audio_format?.toUpperCase() }}</p>
          </div>

          <!-- Controls -->
          <div class="flex-1 flex flex-col items-center gap-1">
            <div class="flex items-center gap-3">
              <button
                class="rounded p-1 transition-colors"
                :class="loopMode !== 'none' ? 'text-cyan-600' : 'text-hint hover:text-body'"
                title="循环模式"
                @click="toggleLoop"
              >
                <Repeat class="h-4 w-4" />
                <span v-if="loopMode === 'one'" class="absolute text-[8px] font-bold -mt-1">1</span>
              </button>
              <button class="rounded p-1 text-hint hover:text-body transition-colors" title="上一首" @click="playPrev">
                <SkipBack class="h-4 w-4" />
              </button>
              <button
                class="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-600 text-white hover:bg-cyan-500 transition-all active:scale-95"
                @click="togglePlay"
              >
                <Pause v-if="isPlaying" class="h-5 w-5" />
                <Play v-else class="h-5 w-5 ml-0.5" />
              </button>
              <button class="rounded p-1 text-hint hover:text-body transition-colors" title="下一首" @click="playNext">
                <SkipForward class="h-4 w-4" />
              </button>
              <span class="text-xs text-hint min-w-[80px] text-center">
                {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
              </span>
            </div>

            <!-- Progress bar -->
            <div class="w-full flex items-center gap-2">
              <span class="text-[10px] text-hint w-8 text-right">{{ formatTime(currentTime) }}</span>
              <div
                class="flex-1 h-1.5 bg-gray-200 rounded-full cursor-pointer group relative"
                @click="seek"
              >
                <div class="absolute inset-y-0 left-0 bg-cyan-500 rounded-full transition-all" :style="{ width: duration ? (currentTime / duration * 100) + '%' : '0%' }" />
                <div class="absolute top-1/2 -translate-y-1/2 h-3 w-3 bg-cyan-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow" :style="{ left: duration ? `calc(${(currentTime / duration * 100)}% - 6px)` : '0%' }" />
              </div>
              <span class="text-[10px] text-hint w-8">{{ formatTime(duration) }}</span>
            </div>
          </div>

          <!-- Volume -->
          <div class="w-32 flex items-center gap-2 flex-shrink-0">
            <Volume2 class="h-4 w-4 text-hint" />
            <div
              class="flex-1 h-1.5 bg-gray-200 rounded-full cursor-pointer relative"
              @click="setVolume"
            >
              <div class="absolute inset-y-0 left-0 bg-gray-600 rounded-full" :style="{ width: (volume * 100) + '%' }" />
            </div>
          </div>

          <!-- Close -->
          <button
            class="flex-shrink-0 rounded-lg p-1.5 text-hint hover:text-red-500 hover:bg-red-50 transition-colors"
            title="关闭播放器"
            @click="stopPlayback"
          >
            <span class="text-lg leading-none">&times;</span>
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.3s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
}
</style>
