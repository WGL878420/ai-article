<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { PenLine, Flame, FileText, Sparkles, TrendingUp, Zap, Loader2, Image, Search } from 'lucide-vue-next'
import type { Article } from '../types'

const router = useRouter()
const stats = ref({ totalArticles: 0, todayGenerated: 0, publishSuccessRate: 0, monthlyCost: 0 })
const recentArticles = ref<Article[]>([])
const loading = ref(true)

const carouselSlides = [
  {
    title: 'AI 智能写作',
    subtitle: '从热点发现到文章发布，一条流水线走完',
    icon: Sparkles,
    action: '开始写作',
    actionPath: '/write',
    prompt: 'A modern minimalist workspace with warm ambient lighting, a sleek laptop on a wooden desk showing flowing text, ink brush calligraphy elements floating in the air, editorial magazine style, soft cream and deep blue tones, wide cinematic composition',
    size: '1792x1024',
  },
  {
    title: '多平台一键发布',
    subtitle: '支持微信公众号、知乎、CSDN 等 20+ 平台',
    icon: Zap,
    action: '配置平台',
    actionPath: '/platforms',
    prompt: 'Abstract network of glowing connection nodes spreading outward like ripples, representing multi-platform publishing, warm golden and teal gradient, soft focus background, editorial design aesthetic, wide banner composition',
    size: '1792x1024',
  },
  {
    title: '实时热点感知',
    subtitle: '微博、知乎、百度多源热搜，发现最佳选题',
    icon: TrendingUp,
    action: '浏览热点',
    actionPath: '/hot',
    prompt: 'Dynamic data visualization with flowing heat map waves in amber and coral tones, trending upward curves, abstract news feed particles streaming, editorial magazine layout style, warm paper texture background, wide cinematic banner',
    size: '1792x1024',
  },
]
const currentSlide = ref(0)
let slideTimer: ReturnType<typeof setInterval> | null = null

function nextSlide() {
  currentSlide.value = (currentSlide.value + 1) % carouselSlides.length
}
function prevSlide() {
  currentSlide.value = (currentSlide.value - 1 + carouselSlides.length) % carouselSlides.length
}
function goSlide(i: number) { currentSlide.value = i }

// Carousel background images — stored in DB via API
const carouselImages = ref<string[]>(['', '', ''])
const generatingImages = ref(false)
const genStatus = ref('')

async function loadCarouselImages() {
  try {
    const res = await axios.get('/api/carousel')
    const images = res.data.data || []
    if (images.length) {
      const urls = ['', '', '']
      images.forEach((img: any) => {
        if (img.slide_index >= 0 && img.slide_index < 3) {
          urls[img.slide_index] = img.image_url
        }
      })
      carouselImages.value = urls
      return
    }
  } catch { /* offline */ }

  // One-time migration: move localStorage images to DB
  try {
    const cached = localStorage.getItem('carousel-bg-images')
    if (cached) {
      const urls = JSON.parse(cached) as string[]
      if (urls.length === 3 && urls.some(u => u && u.startsWith('http'))) {
        carouselImages.value = urls
        const images = urls.map((url, i) => ({
          slide_index: i,
          title: carouselSlides[i].title,
          image_url: url,
          prompt: carouselSlides[i].prompt,
          size: carouselSlides[i].size,
        })).filter(img => img.image_url)
        if (images.length) {
          await axios.post('/api/carousel', { images })
          localStorage.removeItem('carousel-bg-images')
          localStorage.removeItem('carousel-bg-date')
        }
      }
    }
  } catch { /* ignore */ }
}

async function generateCarouselImages() {
  generatingImages.value = true
  genStatus.value = '正在生成背景图...'
  const images: Array<{ slide_index: number; title: string; image_url: string; prompt: string; size: string }> = []

  try {
    for (let i = 0; i < carouselSlides.length; i++) {
      genStatus.value = `正在生成第 ${i + 1}/3 张背景图...`
      const res = await axios.post('/api/images/generate', {
        prompt: carouselSlides[i].prompt,
        size: carouselSlides[i].size,
        n: 1,
      })
      const data = res.data.data
      if (data?.urls?.[0]) {
        carouselImages.value[i] = data.urls[0]
        images.push({
          slide_index: i,
          title: carouselSlides[i].title,
          image_url: data.urls[0],
          prompt: carouselSlides[i].prompt,
          size: carouselSlides[i].size,
        })
      }
    }

    // Save to database
    if (images.length) {
      await axios.post('/api/carousel', { images })
    }
    genStatus.value = ''
  } catch (e: any) {
    genStatus.value = e?.response?.data?.message || '生成失败，请检查图片模型配置'
  }
  generatingImages.value = false
}

onMounted(async () => {
  loadCarouselImages()

  try {
    const [statsRes, articlesRes] = await Promise.all([
      axios.get('/api/stats/overview'),
      axios.get('/api/articles?pageSize=5'),
    ])
    const s = statsRes.data.data
    stats.value = {
      totalArticles: s.totalArticles || 0,
      todayGenerated: s.todayGenerated || 0,
      publishSuccessRate: s.publishSuccessRate || 0,
      monthlyCost: s.monthlyCost || 0,
    }
    recentArticles.value = articlesRes.data.data?.rows || articlesRes.data.data?.list || []
  } catch { /* offline */ }
  loading.value = false
  slideTimer = setInterval(nextSlide, 4000)
})

onUnmounted(() => { if (slideTimer) clearInterval(slideTimer) })

function formatCost(n: number): string {
  if (n >= 100) return `¥${n.toFixed(0)}`
  if (n >= 1) return `¥${n.toFixed(2)}`
  if (n > 0) return `¥${n.toFixed(4)}`
  return '¥0.00'
}
</script>

<template>
  <div class="space-y-5">
    <!-- Carousel -->
    <div class="relative overflow-hidden rounded-2xl bg-[#F3F1ED] dark:bg-slate-800 mb-5 group/carousel">
      <div class="relative h-64">
        <transition name="carousel" mode="out-in">
          <div
            :key="currentSlide"
            class="absolute inset-0 flex items-center px-12 lg:px-16"
          >
            <!-- Background image with overlay -->
            <div
              v-if="carouselImages[currentSlide]"
              class="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
              :style="{ backgroundImage: `url(${carouselImages[currentSlide]})` }"
            />
            <div
              v-if="carouselImages[currentSlide]"
              class="absolute inset-0 bg-gradient-to-r from-[#F3F1ED]/90 via-[#F3F1ED]/60 to-[#F3F1ED]/40 dark:from-slate-800/95 dark:via-slate-800/70 dark:to-slate-800/50"
            />

            <div class="relative z-10 max-w-xl">
              <div class="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 dark:bg-white/10 backdrop-blur">
                <component :is="carouselSlides[currentSlide].icon" class="h-5 w-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h2 class="mb-3 font-display text-3xl font-bold text-title tracking-tight">{{ carouselSlides[currentSlide].title }}</h2>
              <p class="mb-6 text-base text-body leading-relaxed">{{ carouselSlides[currentSlide].subtitle }}</p>
              <button
                class="inline-flex items-center gap-2 rounded-xl bg-card px-5 py-2.5 text-sm font-medium text-title shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
                @click="router.push(carouselSlides[currentSlide].actionPath)"
              >
                {{ carouselSlides[currentSlide].action }}
                <span class="text-hint">→</span>
              </button>
            </div>
          </div>
        </transition>
      </div>

      <!-- Indicators -->
      <div class="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5 z-10">
        <button
          v-for="(_, i) in carouselSlides"
          :key="i"
          class="h-1 rounded-full transition-all duration-300"
          :class="i === currentSlide ? 'w-8 bg-title dark:bg-white' : 'w-4 bg-gray-300/80 dark:bg-gray-600'"
          @click="goSlide(i)"
        />
      </div>

      <!-- Generate / Regenerate button -->
      <button
        class="absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-lg bg-white/70 dark:bg-black/30 backdrop-blur px-3 py-1.5 text-xs font-medium text-body hover:bg-white dark:hover:bg-black/50 transition-colors"
        :disabled="generatingImages"
        @click="generateCarouselImages"
      >
        <Loader2 v-if="generatingImages" class="h-3 w-3 animate-spin" />
        <Image v-else class="h-3 w-3" />
        {{ generatingImages ? genStatus : carouselImages.some(u => u) ? '重新生成' : 'AI 生成背景图' }}
      </button>

      <!-- Generating overlay -->
      <div
        v-if="generatingImages"
        class="absolute inset-0 z-20 flex items-center justify-center bg-[#F3F1ED]/60 dark:bg-slate-800/60 backdrop-blur-sm"
      >
        <div class="flex flex-col items-center gap-3">
          <Loader2 class="h-8 w-8 animate-spin text-primary-500" />
          <span class="text-sm text-body">{{ genStatus }}</span>
        </div>
      </div>
    </div>

    <!-- Stats + Quick Actions -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      <div class="card p-4">
        <p class="mb-0.5 text-xs font-medium text-hint tracking-wide">总文章数</p>
        <p class="font-display text-2xl font-bold text-title">{{ stats.totalArticles }}</p>
      </div>
      <div class="card p-4">
        <p class="mb-0.5 text-xs font-medium text-hint tracking-wide">今日生成</p>
        <p class="font-display text-2xl font-bold text-title">{{ stats.todayGenerated }}</p>
      </div>
      <div class="card p-4">
        <p class="mb-0.5 text-xs font-medium text-hint tracking-wide">发布成功率</p>
        <p class="font-display text-2xl font-bold text-emerald-600">{{ stats.publishSuccessRate }}%</p>
      </div>
      <div class="card p-4 flex flex-col justify-center gap-1.5">
        <button
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
          @click="router.push('/write')"
        >
          <PenLine class="h-4 w-4" /> AI 智能写作
        </button>
        <button
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          @click="router.push('/editor')"
        >
          <FileText class="h-4 w-4" /> 文章编辑器
        </button>
        <button
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
          @click="router.push('/crawl')"
        >
          <Search class="h-4 w-4" /> 文章采集
        </button>
        <button
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
          @click="router.push('/hot')"
        >
          <Flame class="h-4 w-4" /> 热点广场
        </button>
      </div>
    </div>

    <!-- Recent articles -->
    <div class="card p-4">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="font-display text-lg font-semibold text-title">最近文章</h2>
        <router-link to="/articles" class="text-sm font-medium text-primary-600 hover:text-primary-500 transition-colors">查看全部 →</router-link>
      </div>
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 3" :key="i" class="skeleton h-14" />
      </div>
      <div v-else-if="recentArticles.length" class="divide-y divide-divider">
        <router-link
          v-for="a in recentArticles"
          :key="a.id"
          :to="`/articles/${a.id}`"
          class="flex items-center justify-between px-2 py-2.5 rounded-lg transition-colors hover:bg-canvas/70"
        >
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-title">{{ a.title }}</p>
            <p class="mt-0.5 text-xs text-hint">{{ new Date(a.createdAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) }}</p>
          </div>
          <span class="ml-4 flex-shrink-0 tag" :class="a.status === 'published' ? 'tag-emerald' : a.status === 'failed' ? 'tag-red' : 'tag-amber'">
            {{ a.status === 'published' ? '已发布' : a.status === 'failed' ? '失败' : '草稿' }}
          </span>
        </router-link>
      </div>
      <div v-else class="flex flex-col items-center py-8 text-center">
        <FileText class="mb-3 h-10 w-10 text-gray-200 dark:text-gray-700" />
        <p class="text-sm text-hint">还没有文章，开始创作你的第一篇吧</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.carousel-enter-active, .carousel-leave-active { transition: opacity 0.4s ease; }
.carousel-enter-from, .carousel-leave-to { opacity: 0; }
</style>
