<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { marked } from 'marked'
import { useWizardStore } from '../../stores/wizard'
import { CheckCircle, Edit3, Send, Image, Loader2, Sparkles, Layout, Eye } from 'lucide-vue-next'
import AppSelect from '../ui/AppSelect.vue'
import HumanizePanel from '../write/HumanizePanel.vue'

interface HtmlTemplate {
  id: number
  name: string
  category: string
  description: string
}

const wizard = useWizardStore()
const router = useRouter()
const coverGenerating = ref(false)
const seoLoading = ref(false)

const imageModels = ref<Array<{ id: number; name: string; provider: string; model_name: string }>>([])
const selectedImageModelId = ref<number | null>(wizard.selectedImageModelId)
const htmlTemplates = ref<HtmlTemplate[]>([])
const selectedTemplateId = ref<number | null>(null)
const showTemplatePreview = ref(false)
const templatePreviewHtml = ref('')
const templatePreviewLoading = ref(false)
const templateRenderedHtml = ref('')
const templateRenderLoading = ref(false)

const imageModelOptions = computed(() => [
  { label: '不使用配图', value: null as any },
  ...imageModels.value.map(m => ({ label: `${m.provider} — ${m.model_name || m.name}`, value: m.id })),
])

const templateOptions = computed(() => [
  { label: '不使用排版模板', value: null as any },
  ...htmlTemplates.value.map(t => ({ label: `${t.name}（${t.category}）`, value: t.id })),
])

onMounted(async () => {
  try {
    const { default: axios } = await import('axios')
    const [imgRes, tplRes] = await Promise.all([
      axios.get('/api/image-models'),
      axios.get('/api/html-templates'),
    ])
    imageModels.value = imgRes.data.data || []
    htmlTemplates.value = tplRes.data.data || []
  } catch { /* offline */ }

  if (wizard.content && !wizard.seoSummary) {
    generateSeo()
  }
})

async function previewTemplate() {
  if (!selectedTemplateId.value || !wizard.content) return
  templatePreviewLoading.value = true
  showTemplatePreview.value = true
  try {
    const { default: axios } = await import('axios')
    const res = await axios.post('/api/wechat/preview-html', {
      markdown: wizard.content,
      template_id: selectedTemplateId.value,
      title: wizard.seoTitle || wizard.topic,
      author: '',
    })
    templatePreviewHtml.value = res.data.data?.html || ''
  } catch { templatePreviewHtml.value = '<p style="color:red">预览加载失败</p>' }
  templatePreviewLoading.value = false
}

watch(selectedImageModelId, (val) => { wizard.selectedImageModelId = val })

watch(selectedTemplateId, async (id) => {
  if (!id || !wizard.content) {
    templateRenderedHtml.value = ''
    return
  }
  templateRenderLoading.value = true
  try {
    const { default: axios } = await import('axios')
    const res = await axios.post('/api/wechat/preview-html', {
      markdown: wizard.content,
      template_id: id,
      title: wizard.seoTitle || wizard.topic,
      author: '',
    })
    templateRenderedHtml.value = res.data.data?.html || ''
  } catch {
    templateRenderedHtml.value = ''
  }
  templateRenderLoading.value = false
})

async function generateSeo() {
  if (!wizard.content || !wizard.selectedModelId) return
  seoLoading.value = true
  try {
    const { default: axios } = await import('axios')
    const res = await axios.post('/api/write/seo', {
      model_id: wizard.selectedModelId,
      title: wizard.topic,
      content: wizard.content,
    })
    const data = res.data.data || res.data
    if (data.seo_title) wizard.seoTitle = data.seo_title
    if (data.summary) wizard.seoSummary = data.summary
    if (data.tags?.length) wizard.seoTags = data.tags
    if (data.read_time) wizard.readTime = data.read_time
  } catch { /* SEO generation failed, keep defaults */ }
  seoLoading.value = false
}

async function regenerateCover() {
  coverGenerating.value = true
  try {
    const { default: axios } = await import('axios')
    const res = await axios.post('/api/images/generate', {
      image_model_id: wizard.selectedImageModelId,
      prompt: `为文章"${wizard.topic}"生成一张文章封面图，风格现代简洁有视觉冲击力`,
      size: '1792x1024',
      n: 1,
    })
    const urls: string[] = res.data.data?.urls || []
    if (urls.length) wizard.coverImage = urls[0]
  } catch { /* ignore */ }
  coverGenerating.value = false
}

const renderedHtml = computed(() => {
  try { return marked(wizard.content || ' ') as string }
  catch { return wizard.content }
})

const showHumanize = ref(false)
async function applyHumanized(text: string) {
  wizard.content = text
  showHumanize.value = false
  await wizard.saveDraft()
  if (selectedTemplateId.value) {
    refreshTemplateRender()
  }
}

async function refreshTemplateRender() {
  if (!selectedTemplateId.value || !wizard.content) return
  templateRenderLoading.value = true
  try {
    const { default: axios } = await import('axios')
    const res = await axios.post('/api/wechat/preview-html', {
      markdown: wizard.content,
      template_id: selectedTemplateId.value,
      title: wizard.seoTitle || wizard.topic,
      author: '',
    })
    templateRenderedHtml.value = res.data.data?.html || ''
  } catch {
    templateRenderedHtml.value = ''
  }
  templateRenderLoading.value = false
}

function goEdit() {
  wizard.goToStep(1)
}

async function saveAndPublish() {
  await wizard.saveDraft()
  if (wizard.draftId) {
    router.push(`/articles/${wizard.draftId}`)
  } else {
    router.push('/articles')
  }
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Completed badge -->
    <div class="flex items-center gap-2 mb-4 flex-shrink-0">
      <CheckCircle class="h-5 w-5 text-green-500" />
      <span class="text-base font-bold text-title">写作完成</span>
    </div>

    <!-- Image model selection (only show if available) -->
    <div v-if="imageModels.length" class="mb-4 flex-shrink-0">
      <div class="rounded-lg border border-divider bg-canvas/50 p-3 max-w-xs">
        <div class="flex items-center gap-1.5 mb-2">
          <Image class="h-3.5 w-3.5 text-purple-500" />
          <span class="text-xs font-medium text-body">配图模型</span>
        </div>
        <AppSelect v-model="selectedImageModelId" :options="imageModelOptions" placeholder="不使用配图" />
      </div>
    </div>

    <!-- Cover image section -->
    <div class="mb-4 flex-shrink-0">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-medium text-body">文章封面图 <span v-if="wizard.selectedPlatformIds.length" class="text-hint font-normal">(建议 {{ wizard.maxCoverDimensions.width }}×{{ wizard.maxCoverDimensions.height }})</span></span>
        <button
          class="inline-flex items-center gap-1 rounded-lg border border-green-300 px-3 h-7 text-xs text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
          :disabled="coverGenerating"
          @click="regenerateCover"
        >
          <Loader2 v-if="coverGenerating" class="h-3 w-3 animate-spin" />
          <Image v-else class="h-3 w-3" />
          {{ coverGenerating ? '生成中...' : wizard.coverImage ? '重新生成' : 'AI 生成封面' }}
        </button>
      </div>
      <div v-if="wizard.coverImage" class="rounded-lg border border-divider overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img :src="wizard.coverImage" alt="封面图" class="w-full h-32 object-cover" />
      </div>
      <div v-else class="rounded-lg border-2 border-dashed border-amber-300 bg-amber-50 dark:bg-amber-900/10 px-4 py-3 text-center">
        <p class="text-xs text-amber-700 dark:text-amber-400">尚未生成封面图，建议在发布前生成</p>
      </div>
    </div>

    <!-- Template selector -->
    <div v-if="htmlTemplates.length" class="mb-4 flex-shrink-0">
      <div class="rounded-lg border border-divider bg-canvas/50 p-3">
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-1.5">
            <Layout class="h-3.5 w-3.5 text-indigo-500" />
            <span class="text-xs font-medium text-body">公众号排版模板</span>
          </div>
          <button
            v-if="selectedTemplateId"
            class="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-500 transition-colors"
            :disabled="templatePreviewLoading"
            @click="previewTemplate"
          >
            <Eye class="h-3 w-3" />
            {{ templatePreviewLoading ? '加载中...' : '预览效果' }}
          </button>
        </div>
        <AppSelect v-model="selectedTemplateId" :options="templateOptions" placeholder="选择排版模板" />
        <p class="mt-1.5 text-[10px] text-hint">选择后发布到微信公众号时将使用此模板排版</p>
      </div>
    </div>

    <!-- Template preview modal -->
    <Teleport to="body">
      <div v-if="showTemplatePreview" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" @click.self="showTemplatePreview = false">
        <div class="w-full max-w-2xl max-h-[85vh] bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col mx-4">
          <div class="flex items-center justify-between px-5 py-3 border-b border-gray-200 flex-shrink-0">
            <span class="text-sm font-semibold text-gray-800">排版预览</span>
            <button class="text-gray-400 hover:text-gray-600 text-lg" @click="showTemplatePreview = false">&times;</button>
          </div>
          <div class="flex-1 overflow-auto p-1">
            <div v-if="templatePreviewLoading" class="flex items-center justify-center py-20 text-sm text-gray-400">
              <Loader2 class="h-5 w-5 animate-spin mr-2" /> 加载中...
            </div>
            <iframe
              v-else
              :srcdoc="templatePreviewHtml"
              class="w-full border-0"
              style="min-height: 600px; height: 100%;"
              sandbox="allow-same-origin"
            />
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Stats row -->
    <div class="grid grid-cols-5 gap-3 mb-4 flex-shrink-0">
      <div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center">
        <p class="text-xs text-hint">字数</p>
        <p class="text-sm font-medium text-title">{{ wizard.content.replace(/\s/g, '').length }}</p>
      </div>
      <div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center">
        <p class="text-xs text-hint">段落</p>
        <p class="text-sm font-medium text-title">{{ wizard.content.split('\n\n').filter(p => p.trim()).length }}</p>
      </div>
      <div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center">
        <p class="text-xs text-hint">阅读时长</p>
        <p class="text-sm font-medium text-title">{{ wizard.readTime || '~' }} 分钟</p>
      </div>
      <div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center">
        <p class="text-xs text-hint">SEO 标题</p>
        <p class="text-sm font-medium text-title truncate" :title="wizard.seoTitle || wizard.topic">{{ seoLoading ? '生成中...' : (wizard.seoTitle || wizard.topic) }}</p>
      </div>
      <div class="rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center">
        <p class="text-xs text-hint">摘要</p>
        <p class="text-sm font-medium truncate" :class="wizard.seoSummary ? 'text-green-600' : 'text-amber-500'" :title="wizard.seoSummary">{{ seoLoading ? '生成中...' : (wizard.seoSummary ? '已生成' : '未设置') }}</p>
      </div>
    </div>

    <!-- Content preview + optional humanize -->
    <div class="flex gap-4 flex-1 min-h-0">
      <div class="rounded-lg border border-divider bg-white dark:bg-gray-800 flex-1 min-h-0 overflow-hidden">
        <div v-if="templateRenderLoading" class="flex items-center justify-center h-full text-sm text-hint">
          <Loader2 class="h-5 w-5 animate-spin mr-2" /> 模板渲染中...
        </div>
        <iframe
          v-else-if="templateRenderedHtml"
          :srcdoc="templateRenderedHtml"
          class="w-full h-full border-0"
          sandbox="allow-same-origin"
        />
        <div v-else class="p-6 h-full overflow-y-auto hide-scrollbar">
          <div class="prose-preview text-sm" v-html="renderedHtml" />
        </div>
      </div>
      <div v-if="showHumanize" class="w-[380px] flex-shrink-0 min-h-0 overflow-y-auto">
        <HumanizePanel :text="wizard.content" :model-id="wizard.selectedModelId" @apply="applyHumanized" />
      </div>
    </div>

    <!-- Actions teleported to top row -->
    <Teleport to="#step-actions" defer>
      <div class="flex items-center gap-2">
        <button
          class="inline-flex items-center gap-1.5 rounded-lg border px-4 h-8 text-xs font-medium transition-colors"
          :class="showHumanize
            ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300'
            : 'border-teal-300 dark:border-teal-700 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20'"
          @click="showHumanize = !showHumanize"
        >
          <Sparkles class="h-3.5 w-3.5" /> {{ showHumanize ? '关闭润色' : '去AI味/润色' }}
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 h-8 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          @click="goEdit"
        >
          <Edit3 class="h-3.5 w-3.5" /> 继续编辑
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-4 h-8 text-xs font-medium text-white hover:bg-green-500 active:scale-[0.98] transition-all"
          @click="saveAndPublish"
        >
          <Send class="h-3.5 w-3.5" /> 保存并查看
        </button>
      </div>
    </Teleport>
  </div>
</template>
