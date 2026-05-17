<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useWizardStore } from '../../stores/wizard'
import { Flame, ArrowRight, RefreshCw, Cpu, Image, Puzzle, Code2 } from 'lucide-vue-next'
import AppSelect from '../ui/AppSelect.vue'
import PlatformSelector from '../publish/PlatformSelector.vue'
import type { HotItem, ArticleType } from '../../types'

const wizard = useWizardStore()
const router = useRouter()

const hotItems = ref<HotItem[]>([])
const articleTypes = ref<ArticleType[]>([])
const models = ref<Array<{ id: number; name: string; provider: string; model_name: string }>>([])
const imageModels = ref<Array<{ id: number; name: string; provider: string; model_name: string }>>([])
const skills = ref<Array<{ id: number; name: string; icon: string; is_active: boolean }>>([])
const selectedSkillIds = ref<number[]>(wizard.selectedSkillIds || [])
const injections = ref<Array<{ id: number; name: string; category: string | null; injection_type: string; marker: string | null }>>([])
const selectedInjectionIds = ref<number[]>(wizard.selectedInjectionIds || [])
const selectedModelId = ref<number | null>(wizard.selectedModelId)
const selectedImageModelId = ref<number | null>(wizard.selectedImageModelId)
const loadingHot = ref(true)
const hotSource = ref('all')
const hotFilterMode = ref<'source' | 'category'>('source')
const hotCategory = ref('全部')
const hotSources = ['all', 'weibo', 'zhihu', 'baidu', 'toutiao', 'bilibili', 'juejin', 'csdn', 'douyin', 'tieba', 'douban', 'esports'] as const
const hotCategories = ['全部', '科技', '娱乐', '体育', '财经', '游戏', '教育', '社会', '生活']
const sourceLabels: Record<string, string> = { all: '综合', weibo: '微博', zhihu: '知乎', baidu: '百度', toutiao: '头条', douyin: '抖音', bilibili: 'B站', juejin: '掘金', csdn: 'CSDN', douban: '豆瓣', esports: '电竞', tieba: '贴吧' }
const categoryKeywords: Record<string, string[]> = {
  科技: ['AI', '人工智能', '大模型', '芯片', '5G', '量子', '自动驾驶', '机器人', 'Apple', '华为', '小米', 'OpenAI', 'GPT', '编程', '代码', '开源', '服务器', '云计算'],
  娱乐: ['综艺', '明星', '演唱会', '八卦', '电影', '电视剧', '网剧', '票房', '偶像', '演员', '歌手', '网红', '脱口秀'],
  体育: ['NBA', '足球', '世界杯', '奥运会', 'CBA', '中超', '英超', '欧冠', '女排', '乒乓', '马拉松', 'F1', '网球'],
  财经: ['股市', 'A股', '基金', '比特币', '房价', '央行', '美联储', 'GDP', '通胀', '投资', '理财', '上市', '财报'],
  游戏: ['LOL', '王者荣耀', '原神', 'DOTA2', 'CS2', 'APEX', 'Switch', 'PS5', 'Steam', '手游', '电竞', 'LPL', 'KPL'],
}

const stepTabRef = ref<HTMLElement | null>(null)
const stepTabRefs: Record<string, HTMLElement | null> = {}
const stepPillLeft = ref(0)
const stepPillWidth = ref(0)
function setStepTabRef(s: string, el: any) { if (el) stepTabRefs[s] = el }
function updateStepPill() {
  nextTick(() => {
    const container = stepTabRef.value
    const key = hotFilterMode.value === 'source' ? hotSource.value : hotCategory.value
    const activeEl = stepTabRefs[key]
    if (container && activeEl) {
      stepPillLeft.value = activeEl.offsetLeft
      stepPillWidth.value = activeEl.offsetWidth
    }
  })
}
watch([hotSource, hotCategory, hotFilterMode], () => { setTimeout(updateStepPill, 50) })
onMounted(() => { updateStepPill() })

const sourceMap: Record<string, string> = {
  weibo: 'bg-yellow-100 text-yellow-800', zhihu: 'bg-blue-100 text-blue-800',
  baidu: 'bg-red-100 text-red-800', toutiao: 'bg-green-100 text-green-800',
}
const providerNames: Record<string, string> = { anthropic: 'Claude', openai: 'GPT', custom: '自定义' }
const hasModels = computed(() => models.value.length > 0)

const modelOptions = computed(() => models.value.map(m => ({ label: `${providerNames[m.provider] || m.provider} — ${m.name}`, value: m.id })))
const imageModelOptions = computed(() => [
  { label: '不使用配图', value: null as any },
  ...imageModels.value.map(m => ({ label: `${m.provider} — ${m.model_name || m.name}`, value: m.id })),
])
const articleTypeOptions = computed(() => [
  { label: '文章类型', value: '' as any },
  ...articleTypes.value.map(t => ({ label: `${t.icon} ${t.name}`, value: String(t.id) })),
])

watch(selectedModelId, (val) => { wizard.selectedModelId = val })
watch(selectedImageModelId, (val) => { wizard.selectedImageModelId = val })
watch(selectedSkillIds, (val) => { wizard.selectedSkillIds = val }, { deep: true })
watch(selectedInjectionIds, (val) => { wizard.selectedInjectionIds = val }, { deep: true })

const mockHots: HotItem[] = [
  { id: 'm1', title: 'AI 编程工具全面崛起', source: 'weibo', 热度: 998000, rank: 1, url: '#' },
  { id: 'm2', title: '大模型降价潮来了', source: 'zhihu', 热度: 895000, rank: 2, url: '#' },
  { id: 'm3', title: '量子计算新突破', source: 'baidu', 热度: 756000, rank: 3, url: '#' },
  { id: 'm4', title: '智能体 Agent 最新进展', source: 'toutiao', 热度: 654000, rank: 4, url: '#' },
  { id: 'm5', title: 'Apple 发布 AI 新功能', source: 'weibo', 热度: 543000, rank: 5, url: '#' },
  { id: 'm6', title: '特斯拉 FSD 进入中国', source: 'zhihu', 热度: 432000, rank: 6, url: '#' },
]

async function fetchHot() {
  loadingHot.value = true
  try {
    const src = hotFilterMode.value === 'category' ? 'all' : hotSource.value
    const res = await axios.get(`/api/hot?source=${src}`)
    const data = res.data.data
    if (data.items) hotItems.value = data.items.slice(0, 12)
    else if (data.all) {
      const merged: HotItem[] = []
      for (const key of Object.keys(data.all)) merged.push(...data.all[key])
      hotItems.value = merged.sort((a: any, b: any) => (b.热度 || 0) - (a.热度 || 0))
      // Apply category filter client-side
      if (hotFilterMode.value === 'category' && hotCategory.value !== '全部') {
        const kw = categoryKeywords[hotCategory.value] || []
        hotItems.value = hotItems.value.filter(i => kw.some(k => i.title.includes(k))).slice(0, 12)
      } else {
        hotItems.value = hotItems.value.slice(0, 12)
      }
    } else hotItems.value = [...mockHots]
  } catch { hotItems.value = [...mockHots] }
  loadingHot.value = false
}

onMounted(async () => {
  try {
    const [typeRes, modelRes, imgRes, skillRes] = await Promise.all([
      axios.get('/api/article-types'), axios.get('/api/models'), axios.get('/api/image-models'), axios.get('/api/skills'),
    ])
    articleTypes.value = typeRes.data.data || []
    models.value = modelRes.data.data || []
    imageModels.value = imgRes.data.data || []
    skills.value = (skillRes.data.data || []).filter((s: any) => s.is_active)
    if (!selectedSkillIds.value.length) {
      const coreSkills = ['去AI味 — 自然口语', '深度思考 — 批判性思维', '实战派 — 经验驱动', '钩子工程 — 开头即巅峰', '总结升华 — 余音绕梁']
      selectedSkillIds.value = skills.value.filter(s => coreSkills.includes(s.name)).map(s => s.id)
    }
    if (models.value.length) selectedModelId.value = models.value[0].id
    if (imageModels.value.length) {
      const minimax = imageModels.value.find(m => m.provider === 'minimax')
      selectedImageModelId.value = minimax ? minimax.id : imageModels.value[0].id
    }

    wizard.fetchAvailablePlatforms()

    // Load code injections for picker
    try {
      const injRes = await axios.get('/api/injections')
      injections.value = (injRes.data.data || []).filter((i: any) => i.is_active && i.injection_type === 'content')
    } catch {}
  } catch {
    articleTypes.value = [
      { id: 1, name: '教程类', description: '', structure_template: '', writing_prompt: '', seo_prompt: '', icon: '📚', sort_order: 1, is_default: true },
      { id: 2, name: '评测类', description: '', structure_template: '', writing_prompt: '', seo_prompt: '', icon: '🔍', sort_order: 2, is_default: false },
      { id: 3, name: '资讯类', description: '', structure_template: '', writing_prompt: '', seo_prompt: '', icon: '📰', sort_order: 3, is_default: false },
      { id: 4, name: '观点类', description: '', structure_template: '', writing_prompt: '', seo_prompt: '', icon: '💡', sort_order: 4, is_default: false },
      { id: 5, name: '科普类', description: '', structure_template: '', writing_prompt: '', seo_prompt: '', icon: '🔬', sort_order: 5, is_default: false },
    ]
  }
  fetchHot()
})

function pickHot(item: HotItem) { wizard.topic = item.title; wizard.selectedHotTopics = [item] }
function quickStart() {
  if (!wizard.topic) return
  if (!wizard.selectedModelId) { alert('请先选择 AI 写作模型'); return }
  wizard.nextStep()
}
</script>

<template>
  <div>
    <h2 class="mb-1 text-xl font-bold text-title">开始创作</h2>
    <p class="mb-4 text-sm text-hint">选择模型，输入主题，开始 AI 写作</p>

    <!-- Model selection -->
    <div class="mb-5 grid grid-cols-2 gap-3">
      <div class="rounded-xl border border-divider bg-canvas/50 p-4">
        <div class="flex items-center gap-2 mb-2.5">
          <Cpu class="h-4 w-4 text-primary-500" />
          <span class="text-sm font-medium text-body">AI 写作模型</span>
        </div>
        <template v-if="hasModels">
          <AppSelect v-model="selectedModelId" :options="modelOptions" placeholder="请选择写作模型" />
        </template>
        <div v-else class="flex items-center justify-between">
          <span class="text-sm text-amber-600">未配置模型</span>
          <button class="text-sm text-primary-600 hover:text-primary-500 font-medium" @click="router.push('/models')">去配置 →</button>
        </div>
        <p class="mt-1.5 text-xs text-hint">用于大纲生成和文章写作</p>
      </div>

      <div class="rounded-xl border border-divider bg-canvas/50 p-4">
        <div class="flex items-center gap-2 mb-2.5">
          <Image class="h-4 w-4 text-purple-500" />
          <span class="text-sm font-medium text-body">配图模型 <span class="text-xs text-hint font-normal">(可选)</span></span>
        </div>
        <template v-if="imageModels.length">
          <AppSelect v-model="selectedImageModelId" :options="imageModelOptions" placeholder="不使用配图" />
        </template>
        <span v-else class="text-sm text-hint">暂无图片模型</span>
        <p class="mt-1.5 text-xs text-hint">AI 配图生成（MiniMax / DALL-E / Stability）</p>
      </div>
    </div>

    <!-- Skills selector -->
    <div v-if="skills.length" class="mb-5 rounded-xl border border-divider bg-canvas/50 p-4">
      <div class="flex items-center gap-2 mb-2.5">
        <Puzzle class="h-4 w-4 text-amber-500" />
        <span class="text-sm font-medium text-body">写作技能 <span class="text-xs text-hint font-normal">(可多选)</span></span>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="s in skills" :key="s.id"
          class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors"
          :class="selectedSkillIds.includes(s.id)
            ? 'bg-primary-600 text-white'
            : 'bg-gray-100 dark:bg-gray-800 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700'"
          @click="selectedSkillIds.includes(s.id) ? selectedSkillIds = selectedSkillIds.filter(id => id !== s.id) : selectedSkillIds.push(s.id)"
        >
          {{ s.icon }} {{ s.name }}
        </button>
      </div>
    </div>

    <!-- Code injection picker -->
    <div v-if="injections.length" class="mb-5 rounded-xl border border-divider bg-canvas/50 p-4">
      <div class="flex items-center gap-2 mb-2.5">
        <Code2 class="h-4 w-4 text-green-500" />
        <span class="text-sm font-medium text-body">代码片段 <span class="text-xs text-hint font-normal">(选择要注入文章的代码)</span></span>
        <span class="ml-auto text-xs text-hint">{{ selectedInjectionIds.length }}/{{ injections.length }} 个已选</span>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="inj in injections" :key="inj.id"
          class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors"
          :class="selectedInjectionIds.includes(inj.id)
            ? 'bg-green-600 text-white'
            : 'bg-gray-100 dark:bg-gray-800 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700'"
          @click="selectedInjectionIds.includes(inj.id) ? selectedInjectionIds = selectedInjectionIds.filter(id => id !== inj.id) : selectedInjectionIds.push(inj.id)"
        >
          📄 {{ inj.name }}
          <span v-if="inj.marker" class="text-[9px] opacity-60 font-mono">{{ inj.marker }}</span>
        </button>
        <router-link v-if="!injections.length" to="/code-manage" class="text-xs text-primary-600 hover:text-primary-500 mt-1">+ 去代码管理添加</router-link>
      </div>
    </div>

    <!-- Platform selector -->
    <div class="mb-4">
      <PlatformSelector
        :platforms="wizard.availablePlatforms"
        :selected-ids="wizard.selectedPlatformIds"
        :loading="wizard.loadingPlatforms"
        @toggle="wizard.togglePlatform"
      />
    </div>

    <!-- Input row -->
    <div class="flex items-center gap-2.5 mb-3">
      <input
        v-model="wizard.topic"
        type="text"
        placeholder="输入文章主题或标题..."
        class="flex-1 h-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600"
        @keyup.enter="quickStart"
      />
      <AppSelect v-model="wizard.articleType" :options="[{ label: '文章类型', value: '' as any }, ...articleTypes.map(t => ({ label: `${t.icon} ${t.name}`, value: String(t.id) }))]" size="lg" class="w-36" />
      <button
        class="h-10 inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-5 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-40 transition-all shrink-0"
        :disabled="!wizard.topic || !hasModels"
        @click="quickStart"
      >
        开始 <ArrowRight class="h-3.5 w-3.5" />
      </button>
    </div>

    <!-- Writing intent -->
    <div class="mb-5">
      <input
        v-model="wizard.writingIntent"
        type="text"
        placeholder="写作意图（可选）：写给谁看？要解决什么问题？期望什么风格？..."
        class="w-full h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-xs outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-400/10 transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600"
      />
    </div>

    <!-- Hot section -->
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-2 text-sm font-medium text-body"><Flame class="h-4 w-4 text-amber-500" /> 实时热搜</div>
      <div class="flex items-center gap-2">
        <div ref="stepTabRef" class="tab-group" v-if="hotFilterMode === 'source'">
          <div class="tab-pill" :style="{ left: stepPillLeft + 'px', width: stepPillWidth + 'px' }" />
          <button v-for="s in hotSources" :key="s" :ref="el => setStepTabRef(s, el)" class="tab-item" :class="{ active: hotSource === s }" @click="hotSource = s; fetchHot()">{{ sourceLabels[s] }}</button>
        </div>
        <div v-else ref="stepTabRef" class="tab-group">
          <div class="tab-pill" :style="{ left: stepPillLeft + 'px', width: stepPillWidth + 'px' }" />
          <button v-for="c in hotCategories" :key="c" :ref="el => setStepTabRef(c, el)" class="tab-item" :class="{ active: hotCategory === c }" @click="hotCategory = c; fetchHot()">{{ c }}</button>
        </div>
        <span class="text-[10px] text-hint/40 hidden sm:inline">{{ hotFilterMode === 'source' ? '平台' : '分类' }}</span>
        <button class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0" :class="hotFilterMode === 'category' ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'" @click="hotFilterMode = hotFilterMode === 'source' ? 'category' : 'source'; hotSource = 'all'; hotCategory = '全部'; fetchHot()">
          <span class="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm" :class="hotFilterMode === 'category' ? 'translate-x-[18px]' : 'translate-x-[3px]'" />
        </button>
        <button class="rounded-md p-1 text-hint hover:text-gray-600 hover:bg-gray-100 transition-colors" @click="fetchHot" title="刷新"><RefreshCw class="h-3.5 w-3.5" /></button>
      </div>
    </div>

    <div v-if="loadingHot" class="grid grid-cols-2 gap-2">
      <div v-for="i in 6" :key="i" class="h-10 animate-pulse rounded-lg bg-gray-100" />
    </div>
    <div v-else class="grid grid-cols-2 gap-2">
      <button
        v-for="item in hotItems" :key="item.id"
        class="flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-all card card-hover"
        :class="wizard.topic === item.title ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/30 dark:border-primary-600 dark:text-primary-200 ring-1 ring-primary-200 dark:ring-primary-700 shadow-sm' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm bg-card'"
        @click="pickHot(item)"
      >
        <span class="truncate flex-1">{{ item.title }}</span>
        <span class="flex-shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium" :class="sourceMap[item.source] || 'bg-gray-100 text-gray-600'">{{ sourceLabels[item.source] || item.source }}</span>
      </button>
    </div>
  </div>
</template>
