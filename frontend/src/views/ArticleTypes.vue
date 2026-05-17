<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { Tag, Loader2, Image } from 'lucide-vue-next'
import type { ArticleType } from '../types'

const types = ref<ArticleType[]>([])
const loading = ref(true)
const showForm = ref(false)
const editing = ref<ArticleType | null>(null)
const form = ref({ name: '', description: '', structure_template: '', writing_prompt: '', seo_prompt: '', icon: '📝', sort_order: 0, is_default: false })

const BANNER_KEY = 'article-types-bg'
const BANNER_PROMPT = 'Abstract flowing geometric shapes representing writing categories and content organization, soft pastel tones with subtle typography texture, minimalist editorial design aesthetic, warm paper background with ink-brush accents, wide cinematic banner composition'
const bgImage = ref('')
const generatingBg = ref(false)
const genStatus = ref('')

function loadBgImage() {
  const cached = localStorage.getItem(BANNER_KEY)
  if (cached && cached.startsWith('/uploads/')) {
    bgImage.value = cached
  }
}

async function generateBg() {
  generatingBg.value = true
  genStatus.value = 'AI 正在生成背景图...'
  try {
    const res = await axios.post('/api/images/generate', {
      prompt: BANNER_PROMPT,
      size: '1792x1024',
      n: 1,
    })
    const urls: string[] = res.data.data?.urls || []
    if (urls.length) {
      bgImage.value = urls[0]
      localStorage.setItem(BANNER_KEY, urls[0])
    }
  } catch (e: any) {
    genStatus.value = e?.response?.data?.message || '生成失败，请稍后重试'
    setTimeout(() => { genStatus.value = '' }, 3000)
  }
  generatingBg.value = false
}

const defaultTypes: ArticleType[] = [
  { id: 0, name: '教程类', description: '技术教学、操作指南', structure_template: '引言 → 前置准备 → 分步操作 → 常见问题 → 总结', writing_prompt: '以教学为目的，逐步讲解', seo_prompt: '', icon: '📚', sort_order: 1, is_default: true },
  { id: 0, name: '评测类', description: '产品评测、对比', structure_template: '背景 → 外观/功能 → 优缺点 → 评分 → 购买建议', writing_prompt: '', seo_prompt: '', icon: '🔍', sort_order: 2, is_default: false },
  { id: 0, name: '资讯类', description: '行业快讯、动态报道', structure_template: '导语(5W1H) → 详情 → 影响分析 → 展望', writing_prompt: '', seo_prompt: '', icon: '📰', sort_order: 3, is_default: false },
  { id: 0, name: '观点类', description: '行业分析、热点评论', structure_template: '引入 → 论点1/2/3 → 反驳 → 结论', writing_prompt: '', seo_prompt: '', icon: '💡', sort_order: 4, is_default: false },
  { id: 0, name: '科普类', description: '知识普及、原理讲解', structure_template: '引入问题 → 原理拆分 → 类比解释 → 总结', writing_prompt: '', seo_prompt: '', icon: '🔬', sort_order: 5, is_default: false },
  { id: 0, name: '故事类', description: '品牌故事、经历分享', structure_template: '背景 → 冲突 → 转折 → 结局 → 感悟', writing_prompt: '', seo_prompt: '', icon: '📖', sort_order: 6, is_default: false },
]

onMounted(async () => {
  try {
    const res = await axios.get('/api/article-types')
    if (res.data.data?.length) {
      types.value = res.data.data
    } else {
      types.value = [...defaultTypes]
    }
  } catch {
    types.value = [...defaultTypes]
  }
  loading.value = false
  loadBgImage()
})

function openNew() {
  editing.value = null
  form.value = { name: '', description: '', structure_template: '', writing_prompt: '', seo_prompt: '', icon: '📝', sort_order: 0, is_default: false }
  showForm.value = true
}

function openEdit(t: ArticleType) {
  editing.value = t
  form.value = {
    name: t.name,
    description: t.description || '',
    structure_template: t.structure_template || '',
    writing_prompt: t.writing_prompt || '',
    seo_prompt: t.seo_prompt || '',
    icon: t.icon || '📝',
    sort_order: t.sort_order || 0,
    is_default: t.is_default || false,
  }
  showForm.value = true
}

async function save() {
  try {
    if (editing.value?.id) {
      await axios.put(`/api/article-types/${editing.value.id}`, form.value)
    } else {
      await axios.post('/api/article-types', form.value)
    }
    showForm.value = false
    const res = await axios.get('/api/article-types')
    types.value = res.data.data
  } catch {
    // Offline - add locally
    if (!editing.value?.id) {
      types.value.push({ id: Date.now(), ...form.value } as any)
    }
    showForm.value = false
  }
}

async function remove(t: ArticleType) {
  if (!confirm('确定删除此类型？')) return
  try {
    await axios.delete(`/api/article-types/${t.id}`)
    types.value = types.value.filter(x => x.id !== t.id)
  } catch {
    types.value = types.value.filter(x => x.id !== t.id)
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Tag class="h-6 w-6 text-primary-500" />
        <h1 class="font-display text-2xl font-bold text-title">文章类型</h1>
      </div>
      <button class="btn btn-primary" @click="openNew">
        新增类型
      </button>
    </div>

    <!-- Decorative banner -->
    <div class="relative overflow-hidden rounded-2xl bg-card border border-divider h-48 group/banner">
      <div
        v-if="bgImage"
        class="absolute inset-0 bg-cover bg-center opacity-60"
        :style="{ backgroundImage: `url(${bgImage})` }"
      />
      <div class="absolute inset-0 bg-gradient-to-br from-primary-100/60 via-transparent to-transparent dark:from-primary-900/20" />
      <div class="relative z-10 flex items-center justify-between h-full px-6">
        <div>
          <p class="text-sm font-medium text-title mb-1">文章类型管理</p>
          <p class="text-xs text-hint max-w-sm">定义不同文章类型的结构模板与写作提示，让 AI 按照你设定的框架生成内容</p>
        </div>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg border border-divider bg-canvas px-3 py-1.5 text-xs font-medium text-body hover:bg-white dark:hover:bg-slate-700 transition-colors"
          :disabled="generatingBg"
          @click="generateBg"
        >
          <Loader2 v-if="generatingBg" class="h-3 w-3 animate-spin" />
          <Image v-else class="h-3 w-3" />
          {{ generatingBg ? genStatus : bgImage ? '重新生成' : 'AI 生成背景' }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="grid grid-cols-3 gap-4">
      <div v-for="i in 6" :key="i" class="h-32 skeleton" />
    </div>

    <div v-else class="grid grid-cols-3 gap-4">
      <div v-for="t in types" :key="t.id"
           class="group card card-hover p-5 relative overflow-hidden">
        <div class="mb-2 flex items-center gap-2">
          <span class="text-xl">{{ t.icon }}</span>
          <h3 class="font-semibold text-title">{{ t.name }}</h3>
          <span v-if="t.is_default" class="tag bg-primary-50 text-primary-600">默认</span>
        </div>
        <p class="mb-3 text-sm text-hint">{{ t.description }}</p>
        <p class="mb-3 text-xs text-hint">结构: {{ t.structure_template }}</p>
        <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button class="rounded px-2 py-1 text-xs text-primary-600 hover:bg-primary-50" @click="openEdit(t)">编辑</button>
          <button class="rounded px-2 py-1 text-xs text-red-500 hover:bg-red-50" @click="remove(t)">删除</button>
        </div>
      </div>
      <div v-if="!types.length" class="col-span-3 flex flex-col items-center py-16 text-hint">
        <Tag class="mb-3 h-10 w-10 text-gray-300" />
        <p class="text-sm">暂无文章类型，请新增</p>
      </div>
    </div>

    <!-- Form dialog -->
    <Teleport to="body">
      <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30" @click.self="showForm = false">
        <div class="w-full max-w-lg card card-raised p-6 max-h-[80vh] overflow-y-auto">
          <h3 class="mb-4 text-lg font-semibold">{{ editing?.id ? '编辑类型' : '新增类型' }}</h3>
          <div class="space-y-3">
            <div><label class="block text-sm text-body mb-1">名称</label><input v-model="form.name" class="input" /></div>
            <div><label class="block text-sm text-body mb-1">图标</label><input v-model="form.icon" class="input" placeholder="如 📝" /></div>
            <div><label class="block text-sm text-body mb-1">描述</label><textarea v-model="form.description" class="input" rows="2" /></div>
            <div><label class="block text-sm text-body mb-1">结构模板</label><textarea v-model="form.structure_template" class="input" rows="2" /></div>
            <div><label class="block text-sm text-body mb-1">写作 Prompt</label><textarea v-model="form.writing_prompt" class="input" rows="2" /></div>
          </div>
          <div class="mt-4 flex justify-end gap-2">
            <button class="btn btn-secondary" @click="showForm = false">取消</button>
            <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-500" @click="save">保存</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
