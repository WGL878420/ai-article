<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { Code2, Plus, Trash2, Search, X, Grid3x3, List, Download, Upload, GitBranch } from 'lucide-vue-next'

interface Injection {
  id: number
  name: string
  description: string | null
  injection_type: string
  code: string
  language: string | null
  platform: string | null
  placement: string | null
  marker: string | null
  params_schema: string | null
  output_key: string | null
  category: string | null
  is_active: boolean
  sort_order: number
}

const injections = ref<Injection[]>([])
const loading = ref(true)
const searchQuery = ref('')
const activeCategory = ref('全部')
const viewMode = ref<'grid' | 'list'>('grid')
const showForm = ref(false)
const editing = ref<Injection | null>(null)

const defaultCategories = ['全部', '互动组件', '数据展示', '样式美化', '追踪分析', '排版增强', '第三方嵌入', '基础工具', '工具脚本', '其他']

const form = ref({
  name: '',
  description: '',
  injection_type: 'content' as string,
  code: '',
  language: '',
  platform: null as string | null,
  placement: null as string | null,
  marker: null as string | null,
  params_schema: null as string | null,
  output_key: null as string | null,
  category: null as string | null,
  is_active: true,
  sort_order: 0,
})

const typeLabels: Record<string, string> = {
  content: '内容注入', page_script: '页面脚本', page_style: '页面样式', prompt: '提示词', platform: '平台脚本',
}
const typeIcons: Record<string, string> = {
  content: '📄', page_script: '⚡', page_style: '🎨', prompt: '💬', platform: '📤',
}
const typeColors: Record<string, string> = {
  content: 'border-l-blue-400', page_script: 'border-l-amber-400', page_style: 'border-l-pink-400', prompt: 'border-l-purple-400', platform: 'border-l-green-400',
}

const allCategories = computed(() => {
  const cats = new Set(injections.value.map(i => i.category).filter(Boolean))
  return ['全部', ...defaultCategories.filter(c => c !== '全部' && cats.has(c)), ...[...cats].filter(c => !defaultCategories.includes(c))]
})

const filteredInjections = computed(() => {
  let list = injections.value
  if (activeCategory.value !== '全部') {
    list = list.filter(i => i.category === activeCategory.value)
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(i => i.name.toLowerCase().includes(q) || (i.description || '').toLowerCase().includes(q) || i.code.toLowerCase().includes(q))
  }
  return list
})

onMounted(async () => {
  await fetchInjections()
  loading.value = false
})

async function fetchInjections() {
  try {
    const res = await axios.get('/api/injections')
    injections.value = res.data.data || []
  } catch {}
}

function exportModule(inj: Injection) {
  const data = {
    name: inj.name,
    description: inj.description,
    injection_type: inj.injection_type,
    code: inj.code,
    language: inj.language,
    placement: inj.placement,
    marker: inj.marker,
    params_schema: inj.params_schema,
    output_key: inj.output_key,
    category: inj.category,
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = `${inj.name.replace(/[^a-zA-Z\u4e00-\u9fa5]/g, '_')}.json`
  a.click(); URL.revokeObjectURL(url)
}

async function importModule() {
  const input = document.createElement('input')
  input.type = 'file'; input.accept = '.json'
  input.onchange = async () => {
    const file = input.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      await axios.post('/api/injections', {
        name: data.name || '导入模块',
        description: data.description,
        injection_type: data.injection_type || 'content',
        code: data.code,
        language: data.language,
        placement: data.placement,
        marker: data.marker,
        params_schema: typeof data.params_schema === 'string' ? data.params_schema : JSON.stringify(data.params_schema),
        output_key: data.output_key,
        category: data.category,
      })
      await fetchInjections()
    } catch (e: any) { alert('导入失败: ' + (e.message || '格式错误')) }
  }
  input.click()
}

function openNew() {
  editing.value = null
  form.value = { name: '', description: '', injection_type: 'content', code: '', language: '', platform: null, placement: null, marker: null, params_schema: null, output_key: null, category: null, is_active: true, sort_order: 0 }
  showForm.value = true
}

function openEdit(inj: Injection) {
  editing.value = inj
  form.value = {
    name: inj.name, description: inj.description || '',
    injection_type: inj.injection_type, code: inj.code,
    language: inj.language || '', platform: inj.platform,
    placement: inj.placement, marker: inj.marker,
    params_schema: inj.params_schema, output_key: inj.output_key,
    category: inj.category, is_active: inj.is_active, sort_order: inj.sort_order,
  }
  showForm.value = true
}

async function save() {
  try {
    const payload = { ...form.value, platform: form.value.platform || null, placement: form.value.injection_type === 'content' ? form.value.placement : null, marker: form.value.injection_type === 'content' && form.value.placement === 'replace_marker' ? form.value.marker : null }
    if (editing.value?.id) await axios.put(`/api/injections/${editing.value.id}`, payload)
    else await axios.post('/api/injections', payload)
    showForm.value = false
    await fetchInjections()
  } catch (e: any) {
    alert(`保存失败：${e?.response?.data?.message || e?.message || '未知错误'}`)
    showForm.value = false
  }
}

async function toggleActive(inj: Injection) {
  try { await axios.put(`/api/injections/${inj.id}/toggle`); await fetchInjections() } catch (e: any) {
    alert(`操作失败：${e?.response?.data?.message || '未知错误'}`)
  }
}

async function remove(inj: Injection) {
  if (!confirm('确定删除此代码片段？')) return
  try { await axios.delete(`/api/injections/${inj.id}`); injections.value = injections.value.filter(x => x.id !== inj.id) } catch (e: any) {
    alert(`删除失败：${e?.response?.data?.message || '未知错误'}`)
  }
}

function copyCode(code: string) {
  navigator.clipboard.writeText(code).then(() => alert('已复制到剪贴板'))
}
</script>

<template>
  <div class="w-full space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Code2 class="h-6 w-6 text-primary-500" />
        <h1 class="font-display text-2xl font-bold text-title">代码管理</h1>
        <span class="text-sm text-hint">({{ injections.length }} 个片段)</span>
      </div>
      <div class="flex items-center gap-2">
        <button class="rounded-lg border border-divider px-2.5 py-1.5 text-xs text-hint hover:text-body hover:border-gray-400 transition-colors" @click="importModule"><Upload class="h-3.5 w-3.5 inline mr-1" />导入</button>
        <router-link to="/pipelines" class="rounded-lg border border-divider px-2.5 py-1.5 text-xs text-hint hover:text-body hover:border-gray-400 transition-colors"><GitBranch class="h-3.5 w-3.5 inline mr-1" />流水线</router-link>
        <div class="flex rounded-lg border border-divider overflow-hidden">
          <button class="px-2.5 py-1.5 text-xs transition-colors" :class="viewMode === 'grid' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600' : 'text-hint hover:text-body'" @click="viewMode = 'grid'"><Grid3x3 class="h-3.5 w-3.5" /></button>
          <button class="px-2.5 py-1.5 text-xs transition-colors" :class="viewMode === 'list' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600' : 'text-hint hover:text-body'" @click="viewMode = 'list'"><List class="h-3.5 w-3.5" /></button>
        </div>
        <button class="btn btn-primary" @click="openNew"><Plus class="h-4 w-4" /> 添加代码</button>
      </div>
    </div>

    <!-- Search + Category tabs -->
    <div class="space-y-3">
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
        <input v-model="searchQuery" class="w-full h-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 pl-10 pr-10 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all" placeholder="搜索代码片段..." />
        <button v-if="searchQuery" class="absolute right-3 top-1/2 -translate-y-1/2 text-hint hover:text-body" @click="searchQuery = ''"><X class="h-4 w-4" /></button>
      </div>

      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="cat in allCategories" :key="cat"
          class="rounded-full px-3 py-1 text-xs font-medium transition-colors"
          :class="activeCategory === cat ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-hint hover:text-body'"
          @click="activeCategory = cat"
        >{{ cat }}</button>
      </div>
    </div>

    <!-- Grid view -->
    <div v-if="viewMode === 'grid' && !loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <div
        v-for="inj in filteredInjections" :key="inj.id"
        class="card p-4 border-l-4 transition-all cursor-pointer hover:shadow-md"
        :class="[typeColors[inj.injection_type] || 'border-l-gray-300', inj.is_active ? '' : 'opacity-50']"
        @click="openEdit(inj)"
      >
        <div class="flex items-start justify-between mb-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span>{{ typeIcons[inj.injection_type] }}</span>
            <span class="text-sm font-semibold text-title truncate">{{ inj.name }}</span>
            <span class="text-[10px] rounded bg-gray-100 dark:bg-gray-800 px-1 py-0.5 text-hint flex-shrink-0">{{ typeLabels[inj.injection_type] }}</span>
          </div>
          <button
            class="relative inline-flex h-4 w-7 items-center rounded-full transition-colors flex-shrink-0"
            :class="inj.is_active ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'"
            @click.stop="toggleActive(inj)"
          >
            <span class="inline-block h-3 w-3 rounded-full bg-white transition-transform shadow-sm" :class="inj.is_active ? 'translate-x-[14px]' : 'translate-x-[2px]'" />
          </button>
        </div>
        <p v-if="inj.description" class="text-xs text-hint line-clamp-1 mb-2">{{ inj.description }}</p>
        <pre class="rounded bg-gray-900 dark:bg-gray-950 p-2 text-xs text-green-400 font-mono overflow-hidden line-clamp-3">{{ inj.code }}</pre>
        <div class="flex items-center gap-2 mt-2 text-[10px] text-hint">
          <span v-if="inj.language" class="uppercase">{{ inj.language }}</span>
          <span v-if="inj.marker" class="font-mono">标记: {{ inj.marker }}</span>
          <span v-if="inj.category" class="ml-auto rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5">{{ inj.category }}</span>
        </div>
      </div>

      <div v-if="!filteredInjections.length" class="col-span-full flex flex-col items-center py-16 text-hint">
        <Code2 class="mb-3 h-10 w-10 text-gray-300" />
        <p class="text-sm">{{ searchQuery ? '没有匹配的代码片段' : '暂无代码片段' }}</p>
        <button class="mt-2 text-sm text-primary-600 hover:text-primary-500" @click="searchQuery = ''; activeCategory = '全部'">清除筛选</button>
      </div>
    </div>

    <!-- List view -->
    <div v-if="viewMode === 'list' && !loading" class="space-y-2">
      <div
        v-for="inj in filteredInjections" :key="inj.id"
        class="card p-3 flex items-center gap-3 transition-all hover:shadow-sm"
        :class="inj.is_active ? '' : 'opacity-50'"
      >
        <span class="text-lg flex-shrink-0">{{ typeIcons[inj.injection_type] }}</span>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-title truncate">{{ inj.name }}</span>
            <span class="text-[10px] rounded bg-gray-100 dark:bg-gray-800 px-1 py-0.5 text-hint flex-shrink-0">{{ typeLabels[inj.injection_type] }}</span>
            <span v-if="inj.category" class="text-[10px] rounded bg-gray-100 dark:bg-gray-800 px-1 py-0.5 text-hint">{{ inj.category }}</span>
          </div>
          <p v-if="inj.description" class="text-xs text-hint truncate">{{ inj.description }}</p>
        </div>
        <div class="flex items-center gap-1 flex-shrink-0">
          <button class="rounded p-1 text-xs text-hint hover:text-body" @click.stop="copyCode(inj.code)">复制</button>
          <button
            class="relative inline-flex h-4 w-7 items-center rounded-full transition-colors"
            :class="inj.is_active ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'"
            @click.stop="toggleActive(inj)"
          ><span class="inline-block h-3 w-3 rounded-full bg-white transition-transform shadow-sm" :class="inj.is_active ? 'translate-x-[14px]' : 'translate-x-[2px]'" /></button>
          <button class="rounded p-1 text-xs text-hint hover:text-body" @click.stop="exportModule(inj)" title="导出">导出</button>
          <button class="rounded p-1 text-xs text-hint hover:text-body" @click.stop="openEdit(inj)">编辑</button>
          <button class="rounded p-1 text-xs text-red-400 hover:text-red-600" @click.stop="remove(inj)"><Trash2 class="h-3.5 w-3.5" /></button>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <div v-for="i in 6" :key="i" class="skeleton h-32 rounded-xl" />
    </div>

    <!-- Form Dialog -->
    <Teleport to="body">
      <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30" @click.self="showForm = false">
        <div class="w-full max-w-2xl card card-raised p-6 max-h-[85vh] overflow-y-auto">
          <h3 class="mb-4 text-lg font-semibold">{{ editing?.id ? '编辑代码片段' : '添加代码片段' }}</h3>
          <div class="grid grid-cols-2 gap-3">
            <div class="col-span-2"><label class="block text-sm text-body mb-1">名称</label><input v-model="form.name" class="input w-full" placeholder="例如：文章底部CTA" /></div>
            <div class="col-span-2"><label class="block text-sm text-body mb-1">描述</label><input v-model="form.description" class="input w-full" /></div>
            <div>
              <label class="block text-sm text-body mb-1">分类</label>
              <select v-model="form.category" class="input w-full">
                <option :value="null">未分类</option>
                <option v-for="c in defaultCategories.filter(c => c !== '全部')" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm text-body mb-1">类型</label>
              <select v-model="form.injection_type" class="input w-full">
                <option value="content">📄 内容注入 (HTML/JS)</option>
                <option value="page_script">⚡ 页面脚本</option>
                <option value="page_style">🎨 页面样式</option>
                <option value="prompt">💬 提示词</option>
                <option value="platform">📤 平台脚本</option>
              </select>
            </div>
            <div><label class="block text-sm text-body mb-1">语言</label><input v-model="form.language" class="input w-full" placeholder="javascript / css / html" /></div>
            <template v-if="form.injection_type === 'content'">
              <div>
                <label class="block text-sm text-body mb-1">插入位置</label>
                <select v-model="form.placement" class="input w-full">
                  <option :value="null">不指定</option>
                  <option value="before">文章前</option>
                  <option value="after">文章后</option>
                  <option value="replace_marker">替换标记</option>
                </select>
              </div>
              <div v-if="form.placement === 'replace_marker'"><label class="block text-sm text-body mb-1">标记名称</label><input v-model="form.marker" class="input w-full" placeholder="cta-button" /></div>
            </template>
            <div v-if="form.injection_type === 'platform'"><label class="block text-sm text-body mb-1">目标平台</label><input v-model="form.platform" class="input w-full" placeholder="weixin / zhihu ..." /></div>
            <div>
              <label class="block text-sm text-body mb-1">输出键 (output_key)</label>
              <input v-model="form.output_key" class="input w-full" placeholder="例如: toc_html, metadata" />
              <p class="text-[10px] text-hint mt-0.5">流水线中其他步骤可通过 <code v-pre class="bg-gray-100 dark:bg-gray-800 px-1 rounded">{{step.xxx}}</code> 引用此模块的输出</p>
            </div>
          </div>
          <div class="mt-3">
            <label class="block text-sm text-body mb-1">参数定义 (params_schema)</label>
            <textarea v-model="form.params_schema" class="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-xs font-mono focus:border-primary-500 outline-none" rows="4" placeholder='[{"name":"title","type":"string","default":"","description":"标题"}]'></textarea>
            <p class="text-[10px] text-hint mt-0.5">JSON 格式定义参数。代码中用 <code v-pre class="bg-gray-100 dark:bg-gray-800 px-1 rounded">{{params.title}}</code> 引用。也支持 <code v-pre class="bg-gray-100 dark:bg-gray-800 px-1 rounded">{{article.title}}</code> 引用文章上下文</p>
          </div>
          <div class="mt-3">
            <label class="block text-sm text-body mb-1">代码</label>
            <textarea v-model="form.code" class="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm font-mono focus:border-primary-500 outline-none" rows="8" placeholder="粘贴你的代码..." />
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
