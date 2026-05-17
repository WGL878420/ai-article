<script setup lang="ts">
import { ref, onMounted, nextTick, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { marked } from 'marked'
import { FileText, Pencil, Send, Clock, BarChart3, ArrowLeft, CheckCircle2, XCircle, Loader2, Image, Sparkles, Trash2, X, Wand2, Camera } from 'lucide-vue-next'
import type { Article, WechatAccount } from '../types'
import PublishPanel from '../components/publish/PublishPanel.vue'
import HumanizePanel from '../components/write/HumanizePanel.vue'

interface ArticleImage {
  id: number
  prompt: string
  image_url: string
  provider: string
  model_name: string
  size: string
  article_id: number | null
  createdAt: string
}

interface ImageSlot {
  id: string          // unique key
  image: ArticleImage | null
  prompt: string
  size: string
  keep: boolean        // true = keep existing, false = mark for regenerate
  position: number
  heading: string
}

const route = useRoute()
const router = useRouter()
const article = ref<Article | null>(null)
const loading = ref(true)
const renderedHtml = ref('')

// Publish state
const showPublishDialog = ref(false)
const publishing = ref(false)
const publishResults = ref<Array<{ account_id: number; account_name: string; status: 'success' | 'failed'; media_id?: string; error?: string }>>([])

// WeChat accounts kept for backward compat (used by publish dialog — will be removed when dialog is cleaned up)
const wechatAccounts = ref<any[]>([])
const selectedAccountIds = ref<number[]>([])

// Image drawer state
const showImageDrawer = ref(false)
const imageSlots = ref<ImageSlot[]>([])
const analyzing = ref(false)
const generating = ref(false)
const imageError = ref('')
const imageModels = ref<Array<{ id: number; name: string; provider: string; model_name: string }>>([])
const selectedImageModelId = ref<number | null>(null)

// Cover image generation
const coverGenerating = ref(false)
const coverPrompt = ref('')
const coverResults = ref<string[]>([])

// Code injection
const injectedStyleEl = ref<HTMLStyleElement | null>(null)
const injectedScriptEls = ref<HTMLScriptElement[]>([])

async function loadInjections() {
  try {
    const res = await axios.get('/api/injections/active')
    const { pageScripts, pageStyles } = res.data.data || {}

    // Inject styles
    if (pageStyles?.length) {
      if (injectedStyleEl.value) injectedStyleEl.value.remove()
      const style = document.createElement('style')
      style.setAttribute('data-injection', 'true')
      style.textContent = pageStyles.join('\n')
      document.head.appendChild(style)
      injectedStyleEl.value = style
    }

    // Inject scripts
    cleanupScripts()
    if (pageScripts?.length) {
      for (const code of pageScripts) {
        const script = document.createElement('script')
        script.setAttribute('data-injection', 'true')
        script.textContent = code
        document.body.appendChild(script)
        injectedScriptEls.value.push(script)
      }
    }
  } catch {}
}

function cleanupScripts() {
  for (const el of injectedScriptEls.value) el.remove()
  injectedScriptEls.value = []
}

onMounted(async () => {
  try {
    const [articleRes, accountsRes] = await Promise.all([
      axios.get(`/api/articles/${route.params.id}`),
      axios.get('/api/wechat/accounts'),
    ])
    article.value = articleRes.data.data
    renderedHtml.value = marked(article.value?.content || '') as string
    wechatAccounts.value = (accountsRes.data.data || []).filter((a: WechatAccount) => a.status === 'enabled')
  } catch { /* offline */ }
  loading.value = false
  await loadInjections()
})

onUnmounted(() => {
  if (injectedStyleEl.value) injectedStyleEl.value.remove()
  cleanupScripts()
})

async function openPublishDialog() {
  selectedAccountIds.value = wechatAccounts.value.map(a => a.id)
  publishResults.value = []
  showPublishDialog.value = true
}

async function generateCover() {
  if (!article.value) return
  coverGenerating.value = true
  coverResults.value = []
  try {
    const desc = coverPrompt.value.trim() || `现代简洁有视觉冲击力，适合作为文章封面`
    const prompt = `为文章"${article.value.title}"生成文章封面图，${desc}`
    const res = await axios.post('/api/images/generate', {
      image_model_id: selectedImageModelId.value,
      prompt,
      size: '1792x1024',
      n: 4,
    })
    const urls: string[] = res.data.data?.urls || []
    coverResults.value = urls
    if (urls.length > 0) {
      article.value.cover_image = urls[0]
      await axios.put(`/api/articles/${article.value.id}`, { cover_image: urls[0] })
    }
  } catch (e: any) {
    alert('封面生成失败: ' + (e?.response?.data?.message || e.message))
  }
  coverGenerating.value = false
}

function selectCover(url: string) {
  if (!article.value) return
  article.value.cover_image = url
  axios.put(`/api/articles/${article.value.id}`, { cover_image: url }).catch(() => {})
}

const showHumanize = ref(false)
async function applyHumanized(text: string) {
  if (!article.value) return
  article.value.content = text
  renderedHtml.value = marked(text) as string
  try {
    await axios.put(`/api/articles/${article.value.id}`, { content: text })
  } catch { /* offline */ }
  showHumanize.value = false
}

async function deleteArticle() {
  if (!article.value) return
  if (!confirm(`确定要删除文章「${article.value.title}」吗？此操作不可撤销。`)) return
  try {
    await axios.delete(`/api/articles/${article.value.id}`)
    router.push('/articles')
  } catch (e: any) {
    alert('删除失败：' + (e?.response?.data?.message || '未知错误'))
  }
}

async function applyInjections() {
  if (!article.value) return
  try {
    const res = await axios.post(`/api/articles/${article.value.id}/apply-injections`)
    article.value.content = res.data.data.content
    renderedHtml.value = marked(article.value.content) as string
    alert('代码注入已应用！')
  } catch (e: any) {
    alert('应用注入失败：' + (e?.response?.data?.message || '未知错误'))
  }
}

async function publishToWechat() {
  if (!article.value || !selectedAccountIds.value.length) return
  publishing.value = true
  publishResults.value = []

  try {
    const res = await axios.post('/api/wechat/publish', {
      article_id: article.value.id,
      account_ids: selectedAccountIds.value,
    })
    publishResults.value = res.data.data?.results || []
    const anySuccess = publishResults.value.some(r => r.status === 'success')
    if (anySuccess) article.value.status = 'published'
  } catch (e: any) {
    publishResults.value = [{
      account_id: 0,
      account_name: '请求失败',
      status: 'failed',
      error: e?.response?.data?.message || e.message || '网络错误',
    }]
  }
  publishing.value = false
}

// ---- Image drawer ----

async function openImageDrawer() {
  if (!article.value) return
  imageError.value = ''
  showImageDrawer.value = true
  // Load existing images and available models
  const existing: ArticleImage[] = []
  try {
    const [imgRes, modelRes] = await Promise.all([
      axios.get(`/api/articles/${article.value.id}/images`),
      axios.get('/api/image-models'),
    ])
    existing.push(...(imgRes.data.data || []))
    imageModels.value = (modelRes.data.data || []).filter((m: any) => m.status === 'enabled')
    if (imageModels.value.length && !selectedImageModelId.value) {
      const minimax = imageModels.value.find(m => m.provider === 'minimax')
      selectedImageModelId.value = minimax ? minimax.id : imageModels.value[0].id
    }
  } catch { /* offline */ }

  if (existing.length) {
    // Build slots from existing images
    imageSlots.value = existing.map((img, i) => ({
      id: `existing-${img.id}`,
      image: img,
      prompt: img.prompt,
      size: img.size || '1024x1024',
      keep: true,
      position: i,
      heading: '',
    }))
  } else {
    // No images yet — auto-analyze
    await analyzeAndSuggest()
  }
}

async function analyzeAndSuggest() {
  if (!article.value) return
  analyzing.value = true
  imageError.value = ''

  try {
    const res = await axios.post(`/api/articles/${article.value.id}/images/analyze`)
    const { suggestions } = res.data.data as {
      suggestions: Array<{ position: number; heading: string; prompt: string; before: string }>
    }

    imageSlots.value = suggestions.map((s, i) => ({
      id: `slot-${i}`,
      image: null,
      prompt: s.prompt,
      size: '1024x1024',
      keep: false,
      position: s.position,
      heading: s.heading,
    }))
  } catch (e: any) {
    imageError.value = e?.response?.data?.message || '分析失败'
    // Fallback: one slot at beginning
    imageSlots.value = [{
      id: 'slot-0',
      image: null,
      prompt: `为文章"${article.value?.title || ''}"生成配图`,
      size: '1024x1024',
      keep: false,
      position: 0,
      heading: article.value?.title || '',
    }]
  }
  analyzing.value = false
}

function removeSlot(id: string) {
  imageSlots.value = imageSlots.value.filter(s => s.id !== id)
}

function addSlot() {
  imageSlots.value.push({
    id: `slot-${Date.now()}`,
    image: null,
    prompt: '',
    size: '1024x1024',
    keep: false,
    position: imageSlots.value.length,
    heading: '',
  })
}

async function generateImages() {
  if (!article.value) return
  const toGenerate = imageSlots.value.filter(s => !s.keep)
  if (!toGenerate.length) { imageError.value = '没有需要生成/重新生成的图片'; return }

  generating.value = true
  imageError.value = ''

  try {
    const res = await axios.post(`/api/articles/${article.value.id}/images/generate`, {
      prompts: toGenerate.map(s => ({ prompt: s.prompt, size: s.size })),
      image_model_id: selectedImageModelId.value,
    })
    const { results, errors } = res.data.data as {
      results: Array<{ url: string; prompt: string; id: number }>
      errors: Array<{ prompt: string; error: string }>
    }

    // Match results back to slots by prompt
    for (const r of results) {
      const slot = imageSlots.value.find(s => !s.keep && s.prompt === r.prompt)
      if (slot) {
        slot.image = {
          id: r.id,
          prompt: r.prompt,
          image_url: r.url,
          provider: '',
          model_name: '',
          size: slot.size,
          article_id: article.value!.id,
          createdAt: new Date().toISOString(),
        }
        slot.keep = true
      }
    }

    if (errors.length) {
      imageError.value = errors.map(e => `${e.prompt}: ${e.error}`).join('; ')
    }
  } catch (e: any) {
    imageError.value = e?.response?.data?.message || '图片生成失败'
  }
  generating.value = false
}

function insertImagesIntoArticle() {
  if (!article.value) return
  const imagesToInsert = imageSlots.value.filter(s => s.keep && s.image)
  if (!imagesToInsert.length) { imageError.value = '没有可插入的图片'; return }

  let content = article.value.content || ''

  // Build markdown image tags and insert from back to front to preserve positions
  const inserts = imagesToInsert.map(s => ({
    position: s.position,
    md: `\n\n![${s.prompt}](${s.image!.image_url})\n\n`,
  }))
  inserts.sort((a, b) => b.position - a.position)

  for (const ins of inserts) {
    content = content.substring(0, ins.position) + ins.md + content.substring(ins.position)
  }

  article.value.content = content
  renderedHtml.value = marked(content) as string

  // Save updated content
  axios.put(`/api/articles/${article.value.id}`, { content }).catch(() => {})

  showImageDrawer.value = false
  imageError.value = ''
}

function formatDate(d: string): string {
  try { return new Date(d).toLocaleString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return d }
}
</script>

<template>
  <div v-if="loading" class="animate-pulse space-y-4">
    <div class="h-8 w-1/2 skeleton" />
    <div class="h-4 w-1/3 skeleton" />
    <div class="h-[60vh] skeleton" />
  </div>

  <div v-else-if="article" class="space-y-6">
    <!-- Header -->
    <div class="space-y-4 flex-shrink-0">
      <!-- Title row -->
      <div>
        <button class="inline-flex items-center gap-1 text-sm text-hint hover:text-body mb-2 transition-colors" @click="router.push('/articles')">
          <ArrowLeft class="h-3.5 w-3.5" /> 返回列表
        </button>
        <h1 class="font-display text-2xl font-bold text-title break-words">{{ article.title }}</h1>
        <div class="flex items-center gap-3 mt-1 text-sm text-hint">
          <span class="inline-flex items-center gap-1"><Clock class="h-3.5 w-3.5" />{{ formatDate(article.createdAt) }}</span>
          <span class="inline-flex items-center gap-1"><BarChart3 class="h-3.5 w-3.5" />{{ article.content?.replace(/\s/g, '').length || 0 }} 字</span>
          <span v-if="article.read_time">{{ article.read_time }} 分钟阅读</span>
          <span v-if="article.status === 'published'" class="tag tag-emerald text-xs">
            <CheckCircle2 class="h-3 w-3" /> 已发布
          </span>
        </div>
      </div>

      <!-- Action buttons row -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          class="inline-flex items-center gap-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 px-3 py-1.5 text-sm font-medium text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
          @click="document.getElementById('publish-section')?.scrollIntoView({ behavior: 'smooth' })"
        >
          <Send class="h-4 w-4" /> 发布
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 px-3 py-1.5 text-sm font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
          @click="applyInjections"
        >
          <Wand2 class="h-4 w-4" /> 应用注入
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 px-3 py-1.5 text-sm font-medium text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors"
          @click="openImageDrawer"
        >
          <Image class="h-4 w-4" /> AI 配图
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 px-3 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
          @click="router.push(`/articles/${article.id}/edit`)"
        >
          <Pencil class="h-4 w-4" /> 编辑
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors"
          :class="showHumanize
            ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-700 text-primary-700 dark:text-primary-300'
            : 'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-700 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/40'"
          @click="showHumanize = !showHumanize"
        >
          <Sparkles class="h-4 w-4" /> {{ showHumanize ? '关闭面板' : '去 AI 味 / 润色' }}
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 px-3 py-1.5 text-sm font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
          :disabled="coverGenerating"
          @click="generateCover"
        >
          <Loader2 v-if="coverGenerating" class="h-4 w-4 animate-spin" />
          <Camera v-else class="h-4 w-4" />
          {{ coverGenerating ? '生成中...' : '生成封面' }}
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
          @click="deleteArticle"
        >
          <Trash2 class="h-4 w-4" /> 删除
        </button>
      </div>
    </div>

    <!-- Multi-platform publish panel -->
    <div id="publish-section" class="mb-6">
      <PublishPanel :article-id="article.id" />
    </div>

    <!-- Cover image section -->
    <div class="mb-6 space-y-3">
      <!-- Cover prompt input -->
      <div class="flex items-center gap-2">
        <input
          v-model="coverPrompt"
          placeholder="封面描述（可选）：如商务风格、深蓝基调、简约科技感..."
          class="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-xs focus:border-primary-500 outline-none"
          @keydown.enter="generateCover"
        />
        <button class="btn btn-secondary text-xs h-9 flex-shrink-0" :disabled="coverGenerating" @click="generateCover">
          <Loader2 v-if="coverGenerating" class="h-3.5 w-3.5 animate-spin" />
          <Camera v-else class="h-3.5 w-3.5" />
          {{ coverGenerating ? '生成中...' : '生成封面' }}
        </button>
      </div>
      <!-- Cover results gallery -->
      <div v-if="coverResults.length" class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div
          v-for="(url, i) in coverResults"
          :key="i"
          class="relative rounded-lg overflow-hidden cursor-pointer border-2 transition-all"
          :class="article.cover_image === url ? 'border-primary-500 shadow-md' : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'"
          @click="selectCover(url)"
        >
          <img :src="url" class="w-full object-cover" style="aspect-ratio: 900/383" />
          <span v-if="article.cover_image === url" class="absolute top-1.5 left-1.5 rounded bg-primary-500 px-1.5 py-0.5 text-[10px] text-white font-medium">当前封面</span>
        </div>
      </div>
      <!-- Current single cover preview (fallback before multi) -->
      <div v-if="article.cover_image && !coverResults.length" class="relative rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 max-h-48">
        <img :src="article.cover_image" class="w-full object-cover" style="aspect-ratio: 900/383" />
        <span class="absolute top-2 left-2 rounded-md bg-black/50 px-2 py-0.5 text-xs text-white">封面图</span>
      </div>
    </div>

    <!-- Content + Humanize Panel -->
    <div class="flex gap-4 flex-1 min-h-0">
      <div class="flex-1 min-h-0 overflow-hidden card border border-divider">
        <div class="h-full overflow-y-auto p-8 md:p-12">
          <article class="prose-preview max-w-3xl mx-auto" v-html="renderedHtml" />
        </div>
      </div>
      <div v-if="showHumanize && article" class="w-[420px] flex-shrink-0 min-h-0 overflow-y-auto">
        <HumanizePanel :text="article.content || ''" @apply="applyHumanized" />
      </div>
    </div>

    <!-- Image Drawer -->
    <Teleport to="body">
      <div v-if="showImageDrawer" class="fixed inset-0 z-50 flex">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="showImageDrawer = false" />

        <!-- Drawer panel -->
        <div class="relative ml-auto h-full w-full max-w-lg bg-card shadow-2xl overflow-y-auto border-l border-divider">
          <!-- Header -->
          <div class="sticky top-0 z-10 flex items-center justify-between border-b border-divider bg-card/95 backdrop-blur-sm px-6 py-4">
            <div>
              <h2 class="text-lg font-semibold text-title">AI 图片管理</h2>
              <p class="text-xs text-hint mt-0.5">
                {{ imageSlots.filter(s => s.keep && s.image).length }} 张图片 · {{ imageSlots.filter(s => !s.keep).length }} 张待生成
              </p>
            </div>
            <button class="rounded-lg p-1.5 text-hint hover:text-title hover:bg-canvas transition-colors" @click="showImageDrawer = false">
              <X class="h-5 w-5" />
            </button>
          </div>

          <!-- Model selector -->
          <div v-if="imageModels.length" class="mx-6 mt-4">
            <label class="mb-1 block text-xs font-medium text-hint">生成模型</label>
            <select v-model="selectedImageModelId" class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-card px-3 py-1.5 text-sm focus:border-purple-500 outline-none">
              <option v-for="m in imageModels" :key="m.id" :value="m.id">
                {{ m.provider }} — {{ m.model_name || m.name }}
              </option>
            </select>
          </div>
          <div v-else class="mx-6 mt-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
            没有启用的图片模型 — 请先在 <router-link to="/models" class="font-medium underline">模型管理</router-link> 中添加
          </div>

          <!-- Error -->
          <div v-if="imageError" class="mx-6 mt-4 rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-600 dark:text-red-400 flex items-center justify-between">
            <span>{{ imageError }}</span>
            <button class="text-red-400 hover:text-red-600" @click="imageError = ''"><X class="h-3.5 w-3.5" /></button>
          </div>

          <!-- Slots -->
          <div class="px-6 py-4 space-y-4">
            <div
              v-for="(slot, i) in imageSlots"
              :key="slot.id"
              class="rounded-xl border border-divider p-4"
              :class="slot.keep && slot.image ? 'border-green-200 dark:border-green-800 bg-green-50/30 dark:bg-green-900/10' : 'border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-900/10'"
            >
              <div class="flex items-start justify-between mb-3">
                <span class="text-xs font-medium text-hint">#{{ i + 1 }} {{ slot.heading ? `· ${slot.heading}` : '' }}</span>
                <div class="flex items-center gap-1">
                  <!-- Keep / Regenerate toggle -->
                  <label class="inline-flex items-center gap-1.5 text-xs cursor-pointer select-none">
                    <input type="checkbox" v-model="slot.keep" class="h-3.5 w-3.5 rounded border-gray-300 text-green-600" :disabled="!slot.image" />
                    <span :class="slot.keep ? 'text-green-600' : 'text-amber-600'">{{ slot.keep ? '保留' : '生成' }}</span>
                  </label>
                  <button class="rounded p-1 text-hint hover:text-red-500 transition-colors" @click="removeSlot(slot.id)">
                    <Trash2 class="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <!-- Image preview -->
              <div v-if="slot.image" class="mb-3 overflow-hidden rounded-lg border border-divider bg-gray-50 dark:bg-gray-900">
                <img :src="slot.image.image_url" class="w-full h-40 object-cover" :alt="slot.prompt" />
              </div>
              <div v-else class="mb-3 flex items-center justify-center h-24 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-xs text-hint">
                {{ generating ? '正在生成...' : '点击下方「生成图片」创建' }}
              </div>

              <!-- Prompt -->
              <div class="mb-2">
                <label class="mb-1 block text-xs font-medium text-hint">描述文字</label>
                <textarea
                  v-model="slot.prompt"
                  class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-card px-3 py-1.5 text-xs focus:border-purple-500 outline-none resize-none"
                  rows="2"
                />
              </div>

              <!-- Size -->
              <div class="flex items-center gap-2">
                <label class="text-xs font-medium text-hint flex-shrink-0">尺寸:</label>
                <select v-model="slot.size" class="rounded border border-gray-300 dark:border-gray-600 bg-card px-2 py-1 text-xs focus:border-purple-500 outline-none">
                  <option value="1024x1024">1:1 正方形</option>
                  <option value="1792x1024">16:9 横版</option>
                  <option value="1024x1792">9:16 竖版</option>
                </select>
              </div>
            </div>

            <!-- Add slot -->
            <button
              class="flex w-full items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 py-3 text-sm text-hint hover:border-purple-400 hover:text-purple-600 transition-colors"
              @click="addSlot"
            >
              <Sparkles class="h-4 w-4" /> 添加图片位
            </button>

            <!-- Re-analyze -->
            <button
              v-if="imageSlots.length > 0"
              class="btn btn-secondary w-full justify-center"
              :disabled="analyzing"
              @click="analyzeAndSuggest"
            >
              <Wand2 v-if="!analyzing" class="h-4 w-4" />
              <Loader2 v-else class="h-4 w-4 animate-spin" />
              {{ analyzing ? '分析中...' : '重新分析文章' }}
            </button>
          </div>

          <!-- Footer actions -->
          <div class="sticky bottom-0 border-t border-divider bg-card/95 backdrop-blur-sm px-6 py-4 flex gap-3">
            <button
              class="btn btn-secondary flex-1 justify-center py-2.5"
              @click="showImageDrawer = false"
            >
              取消
            </button>
            <button
              class="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 py-2.5 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50 transition-all"
              :disabled="generating || !imageSlots.filter(s => !s.keep).length || !selectedImageModelId"
              @click="generateImages"
            >
              <Loader2 v-if="generating" class="h-4 w-4 animate-spin" />
              <Sparkles v-else class="h-4 w-4" />
              {{ generating ? '生成中...' : `生成图片 (${imageSlots.filter(s => !s.keep).length})` }}
            </button>
            <button
              class="btn btn-primary flex-1 justify-center py-2.5"
              :disabled="!imageSlots.filter(s => s.keep && s.image).length"
              @click="insertImagesIntoArticle"
            >
              插入文章 ({{ imageSlots.filter(s => s.keep && s.image).length }})
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Publish dialog -->
    <Teleport to="body">
      <div v-if="showPublishDialog" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" @click.self="showPublishDialog = false">
        <div class="w-full max-w-lg card card-raised p-6">
          <h2 class="text-lg font-semibold text-title mb-4">发布到微信公众号草稿箱</h2>
          <div v-if="!wechatAccounts.length" class="text-center py-8">
            <p class="text-body mb-4">还没有配置微信账号</p>
            <router-link to="/wechat-accounts" class="text-primary-600 hover:text-primary-500 font-medium">去配置微信账号 →</router-link>
          </div>
          <div v-else class="space-y-3 mb-6">
            <p class="text-sm text-hint">选择要发布到的微信账号（文章将存入对应公众号的草稿箱）：</p>
            <label
              v-for="account in wechatAccounts"
              :key="account.id"
              class="flex items-center gap-3 rounded-lg border border-divider p-3 cursor-pointer transition-colors hover:bg-canvas"
              :class="selectedAccountIds.includes(account.id) ? 'border-primary-400 bg-primary-50/50 dark:bg-primary-900/10' : ''"
            >
              <input type="checkbox" :value="account.id" v-model="selectedAccountIds" class="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
              <div>
                <p class="text-sm font-medium text-title">{{ account.name }}</p>
                <p class="text-xs text-hint">AppId: {{ account.appid }}</p>
              </div>
            </label>
          </div>
          <div v-if="publishResults.length" class="mb-4 space-y-2">
            <div
              v-for="r in publishResults"
              :key="r.account_id"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
              :class="r.status === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'"
            >
              <CheckCircle2 v-if="r.status === 'success'" class="h-4 w-4 flex-shrink-0" />
              <XCircle v-else class="h-4 w-4 flex-shrink-0" />
              <span>{{ r.account_name }}：{{ r.status === 'success' ? '已推送到草稿箱' : (r.error || '发布失败') }}</span>
            </div>
          </div>
          <div class="flex justify-end gap-3">
            <button class="btn btn-secondary" @click="showPublishDialog = false">
              {{ publishResults.length ? '关闭' : '取消' }}
            </button>
            <button
              v-if="wechatAccounts.length"
              class="btn btn-primary"
              :disabled="!selectedAccountIds.length || publishing"
              @click="publishToWechat"
            >
              <Loader2 v-if="publishing" class="h-4 w-4 animate-spin" />
              <Send v-else class="h-4 w-4" />
              {{ publishing ? '发布中...' : '推送到草稿箱' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>

  <div v-else class="flex flex-col items-center py-20">
    <FileText class="mb-3 h-12 w-12 text-gray-200 dark:text-gray-600" />
    <p class="text-body">文章不存在</p>
    <button class="mt-4 text-primary-600 hover:text-primary-500" @click="router.push('/articles')">返回列表</button>
  </div>
</template>
