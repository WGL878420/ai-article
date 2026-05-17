<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { Code2, Plus, Trash2, CheckCircle2, XCircle, Play } from 'lucide-vue-next'

interface Injection {
  id: number
  name: string
  description: string | null
  injection_type: 'content' | 'page_script' | 'page_style' | 'prompt' | 'platform'
  code: string
  language: string | null
  platform: string | null
  hook_point: string | null
  placement: 'replace_marker' | 'before' | 'after' | null
  marker: string | null
  is_active: boolean
  sort_order: number
}

const injections = ref<Injection[]>([])
const loading = ref(true)
const showForm = ref(false)
const editing = ref<Injection | null>(null)
const form = ref({
  name: '',
  description: '',
  injection_type: 'content' as Injection['injection_type'],
  code: '',
  language: '',
  platform: null as string | null,
  placement: null as Injection['placement'],
  marker: null as string | null,
  is_active: true,
  sort_order: 0,
})

const injectionTypeLabels: Record<string, string> = {
  content: '文章内容注入 (HTML/JS)',
  page_script: '页面脚本 (script)',
  page_style: '页面样式 (style)',
  prompt: 'Prompt 提示词',
  platform: '平台发布脚本',
}
const injectionTypeIcons: Record<string, string> = {
  content: '📄',
  page_script: '⚡',
  page_style: '🎨',
  prompt: '💬',
  platform: '📤',
}
const placementLabels: Record<string, string> = {
  replace_marker: '替换标记 {{injection:xxx}}',
  before: '文章前插入',
  after: '文章后插入',
}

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

function openNew() {
  editing.value = null
  form.value = { name: '', description: '', injection_type: 'content', code: '', language: '', platform: null, placement: null, marker: null, is_active: true, sort_order: 0 }
  showForm.value = true
}

function openEdit(inj: Injection) {
  editing.value = inj
  form.value = {
    name: inj.name, description: inj.description || '',
    injection_type: inj.injection_type, code: inj.code,
    language: inj.language || '', platform: inj.platform,
    placement: inj.placement, marker: inj.marker,
    is_active: inj.is_active, sort_order: inj.sort_order,
  }
  showForm.value = true
}

async function save() {
  try {
    const payload = {
      ...form.value,
      platform: form.value.platform || null,
      placement: form.value.injection_type === 'content' ? form.value.placement : null,
      marker: form.value.injection_type === 'content' && form.value.placement === 'replace_marker' ? form.value.marker : null,
    }
    if (editing.value?.id) {
      await axios.put(`/api/injections/${editing.value.id}`, payload)
    } else {
      await axios.post('/api/injections', payload)
    }
    showForm.value = false
    await fetchInjections()
  } catch (e: any) {
    alert(`保存失败：${e?.response?.data?.message || e?.message || '未知错误'}`)
    showForm.value = false
  }
}

async function toggleActive(inj: Injection) {
  try {
    await axios.put(`/api/injections/${inj.id}/toggle`)
    await fetchInjections()
  } catch (e: any) {
    alert(`操作失败：${e?.response?.data?.message || '未知错误'}`)
  }
}

async function remove(inj: Injection) {
  if (!confirm('确定删除此代码注入？')) return
  try {
    await axios.delete(`/api/injections/${inj.id}`)
    injections.value = injections.value.filter(x => x.id !== inj.id)
  } catch (e: any) {
    alert(`删除失败：${e?.response?.data?.message || '未知错误'}`)
  }
}

function getTypeLabel(type: string) { return injectionTypeLabels[type] || type }
function getTypeIcon(type: string) { return injectionTypeIcons[type] || '📦' }
</script>

<template>
  <div class="w-full space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Code2 class="h-6 w-6 text-primary-500" />
        <h1 class="font-display text-2xl font-bold text-title">代码注入</h1>
        <span class="text-sm text-hint">({{ injections.length }} 个)</span>
      </div>
      <button class="btn btn-primary" @click="openNew">
        <Plus class="h-4 w-4" /> 新增注入
      </button>
    </div>
    <p class="text-sm text-hint -mt-4">随心所欲注入 JS/CSS/HTML 到文章内容、页面或发布流程中。五种注入类型覆盖所有场景。</p>

    <!-- Type legend -->
    <div class="flex flex-wrap gap-2">
      <span v-for="(label, type) in injectionTypeLabels" :key="type"
        class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border"
        :class="type === 'content' ? 'border-blue-200 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' :
                type === 'page_script' ? 'border-amber-200 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300' :
                type === 'page_style' ? 'border-pink-200 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-300' :
                type === 'prompt' ? 'border-purple-200 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300' :
                'border-green-200 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'"
      >{{ getTypeIcon(type) }} {{ label }}</span>
    </div>

    <div v-if="loading" class="space-y-3">
      <div v-for="i in 4" :key="i" class="skeleton h-24 rounded-xl" />
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="inj in injections" :key="inj.id"
        class="card p-4 transition-all"
        :class="inj.is_active ? 'border-primary-200/50 dark:border-primary-800/50' : 'opacity-50'"
      >
        <div class="flex items-start justify-between mb-2">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <span>{{ getTypeIcon(inj.injection_type) }}</span>
              <h3 class="text-sm font-semibold text-title truncate">{{ inj.name }}</h3>
              <span v-if="inj.platform" class="text-[10px] rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 text-hint">{{ inj.platform }}</span>
              <span
                class="text-[10px] rounded px-1.5 py-0.5"
                :class="inj.injection_type === 'content' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' :
                        inj.injection_type === 'page_script' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' :
                        inj.injection_type === 'page_style' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-400' :
                        inj.injection_type === 'prompt' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400' :
                        'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400'"
              >{{ getTypeLabel(inj.injection_type) }}</span>
            </div>
            <p v-if="inj.description" class="text-xs text-hint line-clamp-1 mb-1">{{ inj.description }}</p>
            <div class="flex items-center gap-2 text-[10px] text-hint">
              <span v-if="inj.placement" class="bg-gray-100 dark:bg-gray-800 rounded px-1 py-px">{{ placementLabels[inj.placement] || inj.placement }}</span>
              <span v-if="inj.marker" class="font-mono bg-gray-100 dark:bg-gray-800 rounded px-1 py-px">标记: {{ inj.marker }}</span>
              <span v-if="inj.language" class="uppercase bg-gray-100 dark:bg-gray-800 rounded px-1 py-px">{{ inj.language }}</span>
            </div>
          </div>
          <div class="flex items-center gap-1.5 flex-shrink-0">
            <button
              class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
              :class="inj.is_active ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'"
              @click.stop="toggleActive(inj)"
            >
              <span class="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm"
                :class="inj.is_active ? 'translate-x-[18px]' : 'translate-x-[3px]'" />
            </button>
            <button class="rounded p-1 text-xs text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" @click.stop="openEdit(inj)">编辑</button>
            <button class="rounded p-1 text-xs text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors" @click.stop="remove(inj)"><Trash2 class="h-3.5 w-3.5" /></button>
          </div>
        </div>
        <!-- Code preview -->
        <pre class="mt-2 rounded-lg bg-gray-900 dark:bg-gray-950 p-3 text-xs text-green-400 font-mono overflow-x-auto max-h-32 overflow-y-auto">{{ inj.code.substring(0, 300) }}{{ inj.code.length > 300 ? '...' : '' }}</pre>
      </div>

      <div v-if="!loading && !injections.length" class="flex flex-col items-center py-16 text-hint">
        <Code2 class="mb-3 h-10 w-10 text-gray-300" />
        <p class="text-sm">暂无代码注入，点击"新增注入"开始</p>
        <p class="text-xs mt-1">支持 JS、CSS、HTML、提示词四种类型</p>
      </div>
    </div>

    <!-- Form dialog -->
    <Teleport to="body">
      <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30" @click.self="showForm = false">
        <div class="w-full max-w-2xl card card-raised p-6 max-h-[85vh] overflow-y-auto">
          <h3 class="mb-4 text-lg font-semibold">{{ editing?.id ? '编辑代码注入' : '新增代码注入' }}</h3>
          <div class="grid grid-cols-2 gap-3">
            <div class="col-span-2">
              <label class="block text-sm text-body mb-1">名称</label>
              <input v-model="form.name" class="input w-full" placeholder="例如：文章底部CTA按钮、微信着陆页样式..." />
            </div>
            <div class="col-span-2">
              <label class="block text-sm text-body mb-1">描述</label>
              <input v-model="form.description" class="input w-full" placeholder="这段代码用来做什么？" />
            </div>
            <div>
              <label class="block text-sm text-body mb-1">注入类型</label>
              <select v-model="form.injection_type" class="input w-full">
                <option value="content">📄 文章内容注入 (HTML/JS)</option>
                <option value="page_script">⚡ 页面脚本 (script)</option>
                <option value="page_style">🎨 页面样式 (style)</option>
                <option value="prompt">💬 Prompt 提示词</option>
                <option value="platform">📤 平台发布脚本</option>
              </select>
            </div>
            <div>
              <label class="block text-sm text-body mb-1">语言</label>
              <input v-model="form.language" class="input w-full" placeholder="javascript / css / html" />
            </div>

            <!-- Content-type specific -->
            <template v-if="form.injection_type === 'content'">
              <div>
                <label class="block text-sm text-body mb-1">插入位置</label>
                <select v-model="form.placement" class="input w-full">
                  <option :value="null">不指定 (手动调用 API)</option>
                  <option value="before">文章前</option>
                  <option value="after">文章后</option>
                  <option v-pre value="replace_marker">替换标记 {{injection:xxx}}</option>
                </select>
              </div>
              <div v-if="form.placement === 'replace_marker'">
                <label class="block text-sm text-body mb-1">标记名称</label>
                <input v-model="form.marker" class="input w-full" placeholder="例如: cta-button, widget-demo" />
                <p class="text-[10px] text-hint mt-0.5">在文章中使用 <code v-pre class="bg-gray-100 dark:bg-gray-800 px-1 rounded">{{injection:你的标记名}}</code> 即可替换为此代码</p>
              </div>
            </template>

            <!-- Platform specific -->
            <div v-if="form.injection_type === 'platform'">
              <label class="block text-sm text-body mb-1">目标平台</label>
              <input v-model="form.platform" class="input w-full" placeholder="weixin / zhihu / juejin / ... (留空=所有平台)" />
            </div>
          </div>

          <div class="mt-3">
            <label class="block text-sm text-body mb-1">
              代码内容
              <span class="text-xs text-hint ml-2">
                {{ form.injection_type === 'content' ? '支持 HTML + JS' : form.injection_type === 'page_script' ? '纯 JavaScript' : form.injection_type === 'page_style' ? '纯 CSS' : form.injection_type === 'prompt' ? '写入 AI 系统提示词' : '发布时执行的脚本' }}
              </span>
            </label>
            <textarea
              v-model="form.code"
              class="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm font-mono focus:border-primary-500 outline-none"
              rows="10"
              :placeholder="form.injection_type === 'content' ? '<div class=\'cta\'><button onclick=\'...\'>立即行动</button></div>' : form.injection_type === 'page_script' ? 'console.log(\'page loaded\');' : form.injection_type === 'page_style' ? '.article { max-width: 800px; }' : form.injection_type === 'prompt' ? '请在文章中加入以下内容：...' : '// 微信公众号发布时的预处理脚本'" />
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
