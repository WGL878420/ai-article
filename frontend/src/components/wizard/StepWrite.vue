<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import axios from 'axios'
import { marked } from 'marked'
import { useWizardStore } from '../../stores/wizard'
import { Sparkles, Square, ArrowRight, Brain, Image, Loader2 } from 'lucide-vue-next'
import AppSelect from '../ui/AppSelect.vue'

const wizard = useWizardStore()
const streaming = ref(false)
const thinking = ref('')
const error = ref('')
const abortController = ref<AbortController | null>(null)
const styles = ref<Array<{ id: number; name: string }>>([])

// Image generation state
const showImageDialog = ref(false)
const imagePrompt = ref('')
const imageSize = ref('1024x1024')
const imageLoading = ref(false)
const imageError = ref('')
const imageModels = ref<Array<{ id: number; name: string; provider: string; model_name: string }>>([])

// Cover image generation
const coverGenerating = ref(false)

const styleOptions = computed(() => [
  { label: '默认风格', value: '' },
  ...styles.value.map(s => ({ label: s.name, value: String(s.id) })),
])

async function generateCover() {
  coverGenerating.value = true
  try {
    const res = await axios.post('/api/images/generate', {
      image_model_id: wizard.selectedImageModelId,
      prompt: `为文章"${wizard.topic}"生成一张文章封面图，风格现代简洁有视觉冲击力，适合作为文章封面`,
      size: '1792x1024',
      n: 1,
    })
    const urls: string[] = res.data.data?.urls || []
    if (urls.length) {
      wizard.coverImage = urls[0]
    }
  } catch (e: any) {
    imageError.value = e?.response?.data?.message || '封面生成失败'
  }
  coverGenerating.value = false
}

// Image drawer
const showImageDrawer = ref(false)
const imageDrawerCount = ref(3)
const imageDrawerPrompts = ref<string[]>([])
const imageDrawerLoading = ref(false)
const imageDrawerResults = ref<string[]>([])

function extractImagePrompts(): string[] {
  const text = wizard.content
  if (!text) return []
  const prompts: string[] = []

  // Extract section headings as potential image contexts
  const headings = text.match(/^#{2,3}\s+(.+)$/gm)
  if (headings) {
    for (const h of headings) {
      const title = h.replace(/^#{2,3}\s+/, '').trim()
      if (title && title.length > 3 && title.length < 50) {
        prompts.push(`为文章段落"${title}"生成配图，高质量，现代插画风格`)
      }
    }
  }

  // Extract sentences with descriptive keywords
  const descKeywords = ['画面', '图片', '图示', '如图', '展示', '描绘', '呈现', '示例']
  const sentences = text.split(/[。！？\n]/)
  for (const s of sentences) {
    if (prompts.length >= 6) break
    const trimmed = s.trim()
    if (trimmed.length > 15 && trimmed.length < 80) {
      if (descKeywords.some(kw => trimmed.includes(kw))) {
        prompts.push(`根据描述生成配图：${trimmed}`)
      }
    }
  }

  // If not enough, generate generic prompts from topic
  if (prompts.length < 2) {
    prompts.push(`为文章"${wizard.topic}"生成高质量配图，现代简约风格`)
    prompts.push(`为文章"${wizard.topic}"生成概念插图，科技感设计`)
  }

  return prompts.slice(0, 6)
}

function openImageDrawer() {
  if (!imageModels.value.length) {
    imageError.value = '请先在模型管理中配置图片模型'
    return
  }
  imageDrawerPrompts.value = extractImagePrompts()
  imageDrawerCount.value = Math.min(3, imageDrawerPrompts.value.length)
  imageDrawerResults.value = []
  imageError.value = ''
  showImageDrawer.value = true
}

async function generateDrawerImages() {
  imageDrawerLoading.value = true
  imageDrawerResults.value = []
  imageError.value = ''
  const selectedPrompts = imageDrawerPrompts.value.slice(0, imageDrawerCount.value)
  try {
    for (const prompt of selectedPrompts) {
      const res = await axios.post('/api/images/generate', {
        image_model_id: wizard.selectedImageModelId,
        prompt,
        size: imageSize.value,
        n: 1,
      })
      const urls: string[] = res.data.data?.urls || []
      if (urls.length) imageDrawerResults.value.push(urls[0])
    }
  } catch (e: any) {
    imageError.value = e?.response?.data?.message || '图片生成失败'
  }
  imageDrawerLoading.value = false
}

function insertDrawerImages() {
  if (!imageDrawerResults.value.length) return
  for (const url of imageDrawerResults.value) {
    wizard.content += `\n\n![AI 配图](${url})\n\n`
  }
  showImageDrawer.value = false
}

// Synchronized scrolling
const editorEl = ref<HTMLTextAreaElement | null>(null)
const previewEl = ref<HTMLDivElement | null>(null)
let scrollSyncLock = false

function syncScroll(source: 'editor' | 'preview') {
  if (scrollSyncLock) return
  scrollSyncLock = true
  const editor = editorEl.value
  const preview = previewEl.value
  if (!editor || !preview) { scrollSyncLock = false; return }

  if (source === 'editor') {
    const pct = editor.scrollTop / (editor.scrollHeight - editor.clientHeight)
    preview.scrollTop = pct * (preview.scrollHeight - preview.clientHeight)
  } else {
    const pct = preview.scrollTop / (preview.scrollHeight - preview.clientHeight)
    editor.scrollTop = pct * (editor.scrollHeight - editor.clientHeight)
  }
  requestAnimationFrame(() => { scrollSyncLock = false })
}

const renderedHtml = computed(() => {
  try { return marked(wizard.content || ' ') as string }
  catch { return wizard.content }
})
const wordCount = computed(() => wizard.content.replace(/\s/g, '').length)
const paraCount = computed(() => wizard.content.split('\n\n').filter(p => p.trim()).length)

onMounted(async () => {
  try {
    const [styleRes, imgRes] = await Promise.all([
      axios.get('/api/styles'),
      axios.get('/api/image-models'),
    ])
    styles.value = styleRes.data.data || []
    imageModels.value = imgRes.data.data || []
  } catch {
    styles.value = [{ id: 1, name: '通用风格' }]
  }
})

// Auto-scroll to latest content during streaming
watch(() => wizard.content, () => {
  if (!streaming.value) return
  nextTick(() => {
    if (editorEl.value) editorEl.value.scrollTop = editorEl.value.scrollHeight
    if (previewEl.value) previewEl.value.scrollTop = previewEl.value.scrollHeight
  })
})

async function startGenerate() {
  if (wizard.selectedModelId == null) { error.value = '请先在选题步骤选择 AI 模型。'; return }
  error.value = ''
  thinking.value = 'AI 正在思考...'
  streaming.value = true
  wizard.content = ''
  const controller = new AbortController()
  abortController.value = controller

  try {
    const res = await fetch('/api/write/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model_id: wizard.selectedModelId,
        topic: wizard.topic,
        outline: wizard.outline,
        article_type_id: wizard.articleType ? Number(wizard.articleType) : undefined,
        style_id: wizard.selectedStyle ? Number(wizard.selectedStyle) : undefined,
        skill_ids: wizard.selectedSkillIds?.length ? wizard.selectedSkillIds : undefined,
        injection_ids: wizard.selectedInjectionIds?.length ? wizard.selectedInjectionIds : undefined,
        writing_intent: wizard.writingIntent || undefined,
        save_as_article: false,
      }),
      signal: controller.signal,
    })

    if (!res.ok) {
      const errText = await res.text()
      try { error.value = JSON.parse(errText).message || '请求失败' } catch { error.value = '服务器错误' }
      streaming.value = false; return
    }

    const reader = res.body?.getReader()
    if (!reader) { streaming.value = false; return }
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
            if (data.type === 'chunk' && data.content) { wizard.content += data.content; thinking.value = 'AI 正在生成...' }
            if (data.type === 'done') onStreamDone()
            if (data.type === 'error') { error.value = data.error || '生成失败'; streaming.value = false }
          } catch { /* skip */ }
        }
      }
    }
  } catch (err: any) {
    if (err.name !== 'AbortError') error.value = err.message || '网络错误'
  }
  if (streaming.value) onStreamDone()
}

function stopGenerate() {
  abortController.value?.abort()
  streaming.value = false
  thinking.value = ''
}

// Auto-image suggestion after generation
const showImageSuggestion = ref(false)
const selectedSections = ref<Set<number>>(new Set())
const generatingSections = ref(false)

const articleSections = computed(() => {
  const lines = wizard.content.split('\n')
  const sections: { index: number; line: number; title: string }[] = []
  lines.forEach((line, i) => {
    const m = line.match(/^##\s+(.+)/)
    if (m) sections.push({ index: sections.length, line: i, title: m[1].trim() })
  })
  return sections
})

function onStreamDone() {
  streaming.value = false
  thinking.value = ''
  if (articleSections.value.length > 0 && wizard.selectedImageModelId) {
    // Auto-select all sections
    selectedSections.value = new Set(articleSections.value.map(s => s.index))
    showImageSuggestion.value = true
  }
}

async function generateSectionImages() {
  if (!wizard.selectedImageModelId) return
  generatingSections.value = true
  const sections = articleSections.value.filter(s => selectedSections.value.has(s.index))
  const lines = wizard.content.split('\n')
  const inserts: { line: number; markdown: string }[] = []

  for (const section of sections) {
    try {
      const prompt = `为文章章节"${section.title}"生成一张配图，风格现代简约，适合作为该章节的插图`
      const res = await axios.post('/api/images/generate', {
        image_model_id: wizard.selectedImageModelId,
        prompt,
        size: '1024x1024',
        n: 1,
      })
      const urls: string[] = res.data.data?.urls || []
      if (urls.length) {
        inserts.push({
          line: section.line + 1,
          markdown: `![${section.title}](${urls[0]})\n`,
        })
      }
    } catch { /* skip failed sections */ }
  }

  // Insert images after each section heading (reverse order to preserve line indices)
  inserts.sort((a, b) => b.line - a.line)
  for (const ins of inserts) {
    lines.splice(ins.line, 0, ins.markdown)
  }
  wizard.content = lines.join('\n')
  generatingSections.value = false
  showImageSuggestion.value = false
}

// Image generation — single image insert
async function generateAndInsertImage() {
  if (!imagePrompt.value.trim()) return
  imageError.value = ''
  imageLoading.value = true

  try {
    const res = await axios.post('/api/images/generate', {
      image_model_id: wizard.selectedImageModelId,
      prompt: imagePrompt.value,
      size: imageSize.value,
      n: 1,
    })
    const urls: string[] = res.data.data?.urls || []
    if (urls.length) {
      const mdImage = `\n\n![${imagePrompt.value}](${urls[0]})\n\n`
      wizard.content += mdImage
      showImageDialog.value = false
      imagePrompt.value = ''
    } else {
      imageError.value = '未能生成图片，请重试'
    }
  } catch (e: any) {
    imageError.value = e?.response?.data?.message || e.message || '图片生成失败'
  }
  imageLoading.value = false
}

async function autoGenerateImageSuggestion() {
  // Refresh image models in case they were added since mount
  if (!imageModels.value.length) {
    try {
      const res = await axios.get('/api/image-models')
      imageModels.value = res.data.data || []
      if (imageModels.value.length && !wizard.selectedImageModelId) {
        const minimax = imageModels.value.find(m => m.provider === 'minimax')
        wizard.selectedImageModelId = minimax ? minimax.id : imageModels.value[0].id
      }
    } catch { /* keep existing */ }
  }
  imagePrompt.value = `为文章"${wizard.topic || '文章配图'}"生成一张高质量的配图，风格要有视觉冲击力，适合作为文章插图`
  showImageDialog.value = true
}

async function saveAndContinue() {
  await wizard.saveDraft()
  wizard.seoTitle = wizard.topic
  wizard.readTime = Math.max(1, Math.ceil(wordCount.value / 500))
  if (!wizard.draftId) return
  wizard.nextStep()
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Selected topic -->
    <div v-if="wizard.topic" class="flex items-start gap-2 mb-4 px-3 py-2.5 rounded-lg bg-primary-50/50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/50 flex-shrink-0">
      <span class="text-xs font-medium text-primary-600 dark:text-primary-400 whitespace-nowrap mt-0.5">写作主题</span>
      <span class="text-sm text-title font-medium">{{ wizard.topic }}</span>
    </div>

    <!-- Controls teleported to top row -->
    <Teleport to="#step-actions" defer>
      <AppSelect v-model="wizard.selectedStyle" :options="styleOptions" class="w-32" />

      <button
        v-if="!streaming"
        class="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 h-8 text-xs font-medium text-white hover:bg-primary-500 active:scale-[0.98] transition-all flex-shrink-0"
        @click="startGenerate"
      >
        <Sparkles class="h-3.5 w-3.5" /> AI 生成全文
      </button>
      <button
        v-else
        class="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-4 h-8 text-xs font-medium text-white hover:bg-red-400 active:scale-[0.98] transition-all flex-shrink-0"
        @click="stopGenerate"
      >
        <Square class="h-3.5 w-3.5" /> 停止生成
      </button>

      <span v-if="wizard.content" class="text-xs text-hint flex-shrink-0">
        {{ wordCount }} 字 · {{ paraCount }} 段 · {{ Math.max(1, Math.round(wordCount / 300)) }}min
      </span>

      <button
        v-if="wizard.content && !streaming"
        class="inline-flex items-center gap-1.5 rounded-lg border-2 border-dashed border-purple-300 px-4 h-8 text-xs font-medium text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-400 active:scale-[0.98] transition-all flex-shrink-0"
        @click="openImageDrawer"
      >
        <Image class="h-3.5 w-3.5" /> AI 配图
      </button>
      <button
        v-if="wizard.content && !streaming"
        class="inline-flex items-center gap-1.5 rounded-lg border-2 border-dashed border-green-300 px-4 h-8 text-xs font-medium text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 hover:border-green-400 active:scale-[0.98] transition-all flex-shrink-0"
        :disabled="coverGenerating"
        @click="generateCover"
      >
        <Loader2 v-if="coverGenerating" class="h-3.5 w-3.5 animate-spin" />
        <Image v-else class="h-3.5 w-3.5" />
        {{ coverGenerating ? '生成中...' : wizard.coverImage ? '重新生成封面' : '生成封面' }}
      </button>

      <button
        v-if="wizard.content && !streaming"
        class="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 h-8 text-xs font-medium text-white hover:bg-primary-500 active:scale-[0.98] transition-all flex-shrink-0"
        @click="saveAndContinue"
      >
        保存并继续 <ArrowRight class="h-3.5 w-3.5" />
      </button>
    </Teleport>

    <!-- Thinking -->
    <div v-if="thinking" class="mb-3 flex items-center gap-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 px-3 py-2 text-sm text-purple-700 dark:text-purple-400 flex-shrink-0">
      <Brain class="h-4 w-4 animate-pulse" /> {{ thinking }}
    </div>

    <!-- Error -->
    <div v-if="error" class="mb-3 rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-600 dark:text-red-400 flex items-center justify-between flex-shrink-0">
      <span>{{ error }}</span>
      <button class="text-red-400 hover:text-red-600" @click="error = ''">✕</button>
    </div>

    <!-- Editor / Preview split (fills remaining height) -->
    <div class="flex gap-4 flex-1 min-h-0">
      <div class="flex-1 flex flex-col min-h-0">
        <textarea
          ref="editorEl"
          v-model="wizard.content"
          class="flex-1 w-full rounded-lg border border-divider p-4 font-mono text-sm leading-relaxed resize-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
          :class="{ 'typewriter-cursor': streaming }"
          placeholder="选择模型后点击「AI 生成全文」，或直接手动写作..."
          @scroll="syncScroll('editor')"
        />
      </div>
      <div
        ref="previewEl"
        class="flex-1 overflow-auto rounded-lg border border-divider bg-card p-5"
        @scroll="syncScroll('preview')"
      >
        <div class="prose-preview" v-html="renderedHtml" />
      </div>
    </div>

    <!-- Image generation drawer -->
    <Teleport to="body">
      <transition name="drawer-slide">
        <div v-if="showImageDrawer" class="fixed inset-0 z-50 flex justify-end">
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="showImageDrawer = false" />
          <div class="relative w-full max-w-md bg-card h-full shadow-2xl flex flex-col overflow-hidden">
            <!-- Header -->
            <div class="flex items-center justify-between px-5 py-4 border-b border-divider flex-shrink-0">
              <div class="flex items-center gap-2">
                <Image class="h-5 w-5 text-purple-600" />
                <h3 class="text-base font-semibold text-title">AI 生成配图</h3>
              </div>
              <button class="rounded-lg p-1.5 text-hint hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" @click="showImageDrawer = false">&times;</button>
            </div>

            <!-- Content -->
            <div class="flex-1 overflow-y-auto p-5 space-y-4">
              <!-- Image model -->
              <div>
                <label class="mb-1 block text-xs font-medium text-hint">图片模型</label>
                <select v-if="imageModels.length" v-model="wizard.selectedImageModelId" class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-card px-3 py-2 text-sm focus:border-purple-500 outline-none">
                  <option v-for="m in imageModels" :key="m.id" :value="m.id">{{ m.provider }} — {{ m.model_name || m.name }}</option>
                </select>
                <div v-else class="text-xs text-amber-600">暂无图片模型</div>
              </div>

              <!-- Size -->
              <div>
                <label class="mb-1 block text-xs font-medium text-hint">尺寸</label>
                <select v-model="imageSize" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 outline-none">
                  <option value="1024x1024">1024×1024 (正方形)</option>
                  <option value="1792x1024">1792×1024 (横版)</option>
                  <option value="1024x1792">1024×1792 (竖版)</option>
                </select>
              </div>

              <!-- Generate count -->
              <div>
                <label class="mb-1 block text-xs font-medium text-hint">生成数量</label>
                <div class="flex items-center gap-2">
                  <button class="w-8 h-8 rounded-lg border border-gray-300 text-sm hover:bg-gray-50" @click="imageDrawerCount = Math.max(1, imageDrawerCount - 1)">-</button>
                  <span class="w-8 text-center text-sm font-medium">{{ imageDrawerCount }}</span>
                  <button class="w-8 h-8 rounded-lg border border-gray-300 text-sm hover:bg-gray-50" @click="imageDrawerCount = Math.min(imageDrawerPrompts.length, imageDrawerCount + 1)">+</button>
                </div>
              </div>

              <!-- Extracted prompts -->
              <div>
                <label class="mb-1.5 block text-xs font-medium text-hint">匹配到的配图提示词（将生成前 {{ imageDrawerCount }} 张）</label>
                <div class="space-y-2">
                  <div
                    v-for="(p, i) in imageDrawerPrompts.slice(0, imageDrawerCount)"
                    :key="i"
                    class="rounded-lg border border-divider bg-canvas/50 px-3 py-2 text-xs text-body"
                  >
                    <span class="text-hint mr-1">{{ i + 1 }}.</span>{{ p }}
                  </div>
                  <div v-if="!imageDrawerPrompts.length" class="text-xs text-hint">暂无匹配的提示词</div>
                </div>
              </div>

              <!-- Results -->
              <div v-if="imageDrawerResults.length" class="space-y-3">
                <label class="block text-xs font-medium text-hint">生成结果</label>
                <div v-for="(url, i) in imageDrawerResults" :key="i" class="rounded-lg border border-divider overflow-hidden">
                  <img :src="url" class="w-full object-cover" style="max-height: 200px;" />
                </div>
              </div>

              <!-- Error -->
              <div v-if="imageError" class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{{ imageError }}</div>
            </div>

            <!-- Footer -->
            <div class="flex items-center justify-between px-5 py-4 border-t border-divider flex-shrink-0 gap-2">
              <button class="rounded-lg border border-gray-300 px-4 h-9 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors" @click="showImageDrawer = false">取消</button>
              <div class="flex gap-2">
                <button
                  v-if="!imageDrawerResults.length"
                  class="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 h-9 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50 transition-all"
                  :disabled="!imageModels.length || !imageDrawerPrompts.length || imageDrawerLoading"
                  @click="generateDrawerImages"
                >
                  <Loader2 v-if="imageDrawerLoading" class="h-4 w-4 animate-spin" />
                  <Image v-else class="h-4 w-4" />
                  {{ imageDrawerLoading ? '生成中...' : '开始生成' }}
                </button>
                <button
                  v-else
                  class="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 h-9 text-sm font-medium text-white hover:bg-primary-500 transition-all"
                  @click="insertDrawerImages"
                >
                  插入文章
                </button>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>

    <!-- Old single-image dialog (kept for autoGenerateImageSuggestion) -->
    <Teleport to="body">
      <div v-if="showImageDialog" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" @click.self="showImageDialog = false">
        <div class="w-full max-w-md rounded-xl bg-card p-6 shadow-2xl">
          <div class="flex items-center gap-2 mb-4">
            <Image class="h-5 w-5 text-purple-600" />
            <h3 class="text-lg font-semibold text-title">AI 生成配图</h3>
          </div>
          <div class="mb-3">
            <label class="mb-1 block text-xs font-medium text-hint">图片模型</label>
            <select v-if="imageModels.length" v-model="wizard.selectedImageModelId" class="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-card px-3 py-1.5 text-sm focus:border-purple-500 outline-none">
              <option v-for="m in imageModels" :key="m.id" :value="m.id">{{ m.provider }} — {{ m.model_name || m.name }}</option>
            </select>
          </div>
          <div class="mb-3">
            <label class="mb-1 block text-xs font-medium text-hint">图片描述</label>
            <textarea v-model="imagePrompt" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 outline-none resize-none" rows="3" placeholder="描述你想要的图片" />
          </div>
          <div class="mb-3">
            <label class="mb-1 block text-xs font-medium text-hint">尺寸</label>
            <select v-model="imageSize" class="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-purple-500 outline-none">
              <option value="1024x1024">1024×1024</option>
              <option value="1792x1024">1792×1024</option>
              <option value="1024x1792">1024×1792</option>
            </select>
          </div>
          <div v-if="imageError" class="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{{ imageError }}</div>
          <div class="flex justify-end gap-2">
            <button class="rounded-lg border border-gray-300 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800" @click="showImageDialog = false">取消</button>
            <button class="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50 active:scale-[0.98] transition-all" :disabled="!imagePrompt.trim() || !imageModels.length || imageLoading" @click="generateAndInsertImage">
              <Loader2 v-if="imageLoading" class="h-4 w-4 animate-spin" />
              <Image v-else class="h-4 w-4" />
              {{ imageLoading ? '生成中...' : '生成并插入' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Image suggestion dialog after generation -->
    <Teleport to="body">
      <div v-if="showImageSuggestion" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30" @click.self="showImageSuggestion = false">
        <div class="w-full max-w-md card card-raised p-6 mx-4 max-h-[80vh] flex flex-col">
          <h3 class="text-lg font-semibold text-title mb-1">生成文章配图</h3>
          <p class="text-sm text-hint mb-4">检测到 {{ articleSections.length }} 个章节，选择需要配图的章节：</p>

          <div class="flex-1 overflow-y-auto space-y-2 mb-4 min-h-0">
            <label
              v-for="s in articleSections"
              :key="s.index"
              class="flex items-center gap-3 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
            >
              <input
                type="checkbox"
                :checked="selectedSections.has(s.index)"
                class="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                @change="selectedSections.has(s.index) ? selectedSections.delete(s.index) : selectedSections.add(s.index); selectedSections = new Set(selectedSections)"
              />
              <span class="text-sm text-body truncate">{{ s.title }}</span>
            </label>
          </div>

          <div class="flex items-center justify-end gap-2">
            <button class="btn btn-secondary text-sm" @click="showImageSuggestion = false">跳过</button>
            <button
              class="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50 transition-all"
              :disabled="!selectedSections.size || generatingSections"
              @click="generateSectionImages"
            >
              <Loader2 v-if="generatingSections" class="h-4 w-4 animate-spin" />
              <Image v-else class="h-4 w-4" />
              {{ generatingSections ? `正在生成 (${selectedSections.size} 张)...` : `生成 ${selectedSections.size} 张配图` }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.drawer-slide-enter-active,
.drawer-slide-leave-active { transition: all 0.3s ease; }
.drawer-slide-enter-active .relative,
.drawer-slide-leave-active .relative { transition: transform 0.3s ease; }
.drawer-slide-enter-from .relative,
.drawer-slide-leave-to .relative { transform: translateX(100%); }
</style>
