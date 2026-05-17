<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { Palette, Loader2, Image } from 'lucide-vue-next'

interface Style {
  id: number
  name: string
  description: string
  prompt_template?: string
  is_default: boolean
}

const styles = ref<Style[]>([])
const loading = ref(true)
const showForm = ref(false)
const editing = ref<Style | null>(null)
const form = ref({ name: '', description: '', prompt_template: '', is_default: false })

const BANNER_KEY = 'writing-styles-bg'
const BANNER_PROMPT = 'Elegant abstract brush strokes with fluid color gradients and artistic textures, representing different writing styles and creative expression, soft editorial design aesthetic, muted warm tones with subtle ink splatter accents, wide cinematic banner composition'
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

const defaultStyles: Style[] = [
  { id: 0, name: '科技博主风', description: '适用于技术资讯、产品评测', is_default: true },
  { id: 0, name: '轻松科普风', description: '面向大众的科普内容，通俗易懂', is_default: false },
  { id: 0, name: '深度观点风', description: '行业分析、观点输出', is_default: false },
  { id: 0, name: '故事叙述风', description: '以故事为主线的内容', is_default: false },
  { id: 0, name: '官方通告风', description: '正式的企业/产品公告', is_default: false },
]

onMounted(async () => {
  try {
    const res = await axios.get('/api/styles')
    if (res.data.data?.length) {
      styles.value = res.data.data
    } else {
      styles.value = [...defaultStyles]
    }
  } catch {
    styles.value = [...defaultStyles]
  }
  loading.value = false
  loadBgImage()
})

function openNew() {
  editing.value = null
  form.value = { name: '', description: '', prompt_template: '', is_default: false }
  showForm.value = true
}

function openEdit(s: Style) {
  editing.value = s
  form.value = {
    name: s.name,
    description: s.description || '',
    prompt_template: s.prompt_template || '',
    is_default: s.is_default,
  }
  showForm.value = true
}

async function save() {
  try {
    if (editing.value?.id) {
      await axios.put(`/api/styles/${editing.value.id}`, form.value)
    } else {
      await axios.post('/api/styles', form.value)
    }
    showForm.value = false
    const res = await axios.get('/api/styles')
    styles.value = res.data.data
  } catch {
    if (!editing.value?.id) {
      styles.value.push({ id: Date.now(), ...form.value } as any)
    }
    showForm.value = false
  }
}

async function setDefault(s: Style) {
  try {
    await axios.put(`/api/styles/${s.id}/default`)
    styles.value.forEach(x => { x.is_default = x.id === s.id })
  } catch {
    styles.value.forEach(x => { x.is_default = x.id === s.id })
  }
}

async function remove(s: Style) {
  if (!confirm('确定删除此风格？')) return
  try {
    await axios.delete(`/api/styles/${s.id}`)
    styles.value = styles.value.filter(x => x.id !== s.id)
  } catch {
    styles.value = styles.value.filter(x => x.id !== s.id)
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Palette class="h-6 w-6 text-primary-500" />
        <h1 class="font-display text-2xl font-bold text-title">风格管理</h1>
      </div>
      <button class="btn btn-primary" @click="openNew">
        新增风格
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
          <p class="text-sm font-medium text-title mb-1">写作风格管理</p>
          <p class="text-xs text-hint max-w-sm">管理不同写作风格的 Prompt 模板，让 AI 按照你设定的语调和文风生成内容</p>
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
      <div v-for="i in 3" :key="i" class="h-24 skeleton" />
    </div>

    <div v-else class="grid grid-cols-3 gap-4">
      <div v-for="s in styles" :key="s.id"
           class="group card card-hover p-5 relative overflow-hidden">
        <div class="mb-2 flex items-center justify-between">
          <h3 class="font-semibold text-title">{{ s.name }}</h3>
          <span v-if="s.is_default" class="tag tag-emerald">默认</span>
        </div>
        <p class="mb-3 text-sm text-hint">{{ s.description }}</p>
        <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button class="rounded px-2 py-1 text-xs text-primary-600 hover:bg-primary-50" @click="openEdit(s)">编辑</button>
          <button v-if="!s.is_default" class="rounded px-2 py-1 text-xs text-green-600 hover:bg-green-50" @click="setDefault(s)">设为默认</button>
          <button class="rounded px-2 py-1 text-xs text-red-500 hover:bg-red-50" @click="remove(s)">删除</button>
        </div>
      </div>
      <div v-if="!styles.length" class="col-span-3 flex flex-col items-center py-16 text-hint">
        <Palette class="mb-3 h-10 w-10 text-gray-300" />
        <p class="text-sm">暂无写作风格，请新增</p>
      </div>
    </div>

    <!-- Form dialog -->
    <Teleport to="body">
      <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30" @click.self="showForm = false">
        <div class="w-full max-w-lg card card-raised p-6">
          <h3 class="mb-4 text-lg font-semibold">{{ editing?.id ? '编辑风格' : '新增风格' }}</h3>
          <div class="space-y-3">
            <div><label class="block text-sm text-body mb-1">名称</label><input v-model="form.name" class="input" /></div>
            <div><label class="block text-sm text-body mb-1">描述</label><textarea v-model="form.description" class="input" rows="2" /></div>
            <div><label class="block text-sm text-body mb-1">Prompt 模板</label><textarea v-model="form.prompt_template" class="w-full rounded-lg border px-3 py-2 text-sm font-mono focus:border-primary-500 outline-none" rows="3" placeholder="描述写作风格的特征..." /></div>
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
