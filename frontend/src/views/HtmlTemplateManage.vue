<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import {
  Layout,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
} from 'lucide-vue-next'

interface HtmlTemplate {
  id: number
  name: string
  category: string
  description: string | null
  html_content: string
  thumbnail: string | null
  is_default?: boolean
  sort_order?: number
}

const templates = ref<HtmlTemplate[]>([])
const loading = ref(true)
const filterCategory = ref<string>('__all__')

const showEditor = ref(false)
const showPreview = ref(false)
const showDeleteConfirm = ref(false)
const editorLoading = ref(false)
const saving = ref(false)

const editing = ref<HtmlTemplate | null>(null)
const previewTarget = ref<HtmlTemplate | null>(null)
const deleteTarget = ref<HtmlTemplate | null>(null)

const form = ref({
  name: '',
  category: '通用',
  description: '',
  html_content: '<!DOCTYPE html>\n<html>\n<head><meta charset="utf-8"><title>预览</title></head>\n<body>\n<p>在此编写 HTML 排版模板</p>\n</body>\n</html>',
})

const categories = computed(() => {
  const set = new Set<string>()
  for (const t of templates.value) {
    if (t.category) set.add(t.category)
  }
  return Array.from(set).sort()
})

const filteredTemplates = computed(() => {
  if (filterCategory.value === '__all__') return templates.value
  return templates.value.filter(t => t.category === filterCategory.value)
})

onMounted(async () => {
  await fetchTemplates()
  loading.value = false
})

async function fetchTemplates() {
  try {
    const res = await axios.get('/api/html-templates')
    templates.value = res.data.data ?? res.data ?? []
  } catch {
    templates.value = []
  }
}

async function fetchDetail(id: number): Promise<HtmlTemplate | null> {
  try {
    const res = await axios.get(`/api/html-templates/${id}`)
    return res.data.data ?? res.data ?? null
  } catch {
    return null
  }
}

function openNew() {
  editing.value = null
  form.value = {
    name: '',
    category: '通用',
    description: '',
    html_content: '<!DOCTYPE html>\n<html>\n<head><meta charset="utf-8"><title>预览</title></head>\n<body>\n<p>在此编写 HTML 排版模板</p>\n</body>\n</html>',
  }
  showEditor.value = true
}

async function openEdit(t: HtmlTemplate) {
  editing.value = t
  editorLoading.value = true
  showEditor.value = true
  const detail = await fetchDetail(t.id)
  editorLoading.value = false
  const src = detail ?? t
  form.value = {
    name: src.name,
    category: src.category,
    description: src.description ?? '',
    html_content: src.html_content || '',
  }
}

async function save() {
  if (!form.value.name.trim()) {
    alert('请填写模板名称')
    return
  }
  if (!form.value.category.trim()) {
    alert('请填写分类')
    return
  }
  saving.value = true
  try {
    const payload = {
      name: form.value.name.trim(),
      category: form.value.category.trim(),
      description: form.value.description.trim() || null,
      html_content: form.value.html_content,
    }
    if (editing.value?.id) {
      await axios.put(`/api/html-templates/${editing.value.id}`, payload)
    } else {
      await axios.post('/api/html-templates', payload)
    }
    showEditor.value = false
    await fetchTemplates()
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } }; message?: string }
    alert(`保存失败：${err?.response?.data?.message || err?.message || '未知错误'}`)
  } finally {
    saving.value = false
  }
}

function openPreview(t: HtmlTemplate) {
  previewTarget.value = t
  showPreview.value = true
}

function requestDelete(t: HtmlTemplate) {
  deleteTarget.value = t
  showDeleteConfirm.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value?.id) return
  const id = deleteTarget.value.id
  try {
    await axios.delete(`/api/html-templates/${id}`)
    templates.value = templates.value.filter(x => x.id !== id)
  } catch (e: unknown) {
    const err = e as { response?: { data?: { message?: string } }; message?: string }
    alert(`删除失败：${err?.response?.data?.message || err?.message || '未知错误'}`)
  } finally {
    cancelDelete()
  }
}

function cancelDelete() {
  showDeleteConfirm.value = false
  deleteTarget.value = null
}

const iframeSandbox = 'allow-same-origin'
</script>

<template>
  <div class="w-full space-y-6 pb-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-2">
        <Layout class="h-6 w-6 text-primary-500" />
        <h1 class="font-display text-2xl font-bold text-title">排版模板</h1>
        <span class="text-sm text-hint">({{ templates.length }} 个)</span>
      </div>
      <button type="button" class="btn btn-primary shrink-0" @click="openNew">
        <Plus class="h-4 w-4" />
        新建模板
      </button>
    </div>
    <p class="text-sm text-hint -mt-2">
      管理文章 HTML 排版模板；卡片预览为缩放展示，点击卡片可全屏查看效果。
    </p>

    <!-- Category filters -->
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="rounded-full px-3 py-1 text-xs font-medium transition-colors"
        :class="filterCategory === '__all__'
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 text-body hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700'"
        @click="filterCategory = '__all__'"
      >
        全部
      </button>
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        class="rounded-full px-3 py-1 text-xs font-medium transition-colors"
        :class="filterCategory === cat
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 text-body hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700'"
        @click="filterCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div v-if="loading" class="grid grid-cols-2 lg:grid-cols-3 gap-3">
      <div v-for="i in 6" :key="i" class="skeleton h-64 rounded-xl" />
    </div>

    <div v-else class="grid grid-cols-2 lg:grid-cols-3 gap-3">
      <div
        v-for="t in filteredTemplates"
        :key="t.id"
        class="card group relative flex flex-col overflow-hidden cursor-pointer transition-all hover:ring-1 hover:ring-primary-200 dark:hover:ring-primary-800"
        role="button"
        tabindex="0"
        @click="openPreview(t)"
        @keydown.enter.prevent="openPreview(t)"
      >
        <div class="flex items-start justify-between gap-2 p-3 pb-0">
          <div class="min-w-0 flex-1">
            <h3 class="truncate text-sm font-semibold text-title">{{ t.name }}</h3>
            <span
              class="mt-1 inline-block rounded-md bg-primary-50 px-2 py-0.5 text-[10px] font-medium text-primary-700 dark:bg-primary-950/50 dark:text-primary-300"
            >
              {{ t.category }}
            </span>
          </div>
          <div class="flex shrink-0 gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              class="rounded-lg p-1.5 text-hint hover:bg-gray-100 hover:text-primary-600 dark:hover:bg-gray-800"
              title="编辑"
              @click.stop="openEdit(t)"
            >
              <Pencil class="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              class="rounded-lg p-1.5 text-hint hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
              title="删除"
              @click.stop="requestDelete(t)"
            >
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div class="relative mx-3 mt-2 mb-3 flex-1 overflow-hidden rounded-lg border border-divider bg-white dark:bg-gray-950">
          <div class="relative h-36 w-full overflow-hidden">
            <iframe
              class="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
              :title="`预览 ${t.name}`"
              :srcdoc="t.html_content"
              :sandbox="iframeSandbox"
              style="width: 400%; height: 400%; transform: scale(0.25)"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-if="!loading && !filteredTemplates.length" class="flex flex-col items-center py-16 text-hint">
      <Layout class="mb-3 h-10 w-10 text-gray-300" />
      <p class="text-sm">
        {{ filterCategory === '__all__' ? '暂无模板，点击「新建模板」添加' : '该分类下暂无模板' }}
      </p>
    </div>

    <!-- Editor modal -->
    <Teleport to="body">
      <div
        v-if="showEditor"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        @click.self="showEditor = false"
      >
        <div class="card card-raised flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden">
          <div class="flex items-center justify-between border-b border-divider px-4 py-3">
            <h3 class="text-lg font-semibold text-title">
              {{ editing?.id ? '编辑模板' : '新建模板' }}
            </h3>
            <button
              type="button"
              class="rounded-lg p-2 text-hint hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="关闭"
              @click="showEditor = false"
            >
              <X class="h-5 w-5" />
            </button>
          </div>
          <div v-if="editorLoading" class="flex flex-1 items-center justify-center gap-2 py-24 text-hint">
            <Loader2 class="h-6 w-6 animate-spin" />
            <span>加载中…</span>
          </div>
          <template v-else>
            <div class="grid flex-1 min-h-0 grid-cols-1 gap-0 border-b border-divider lg:grid-cols-2 lg:divide-x lg:divide-divider">
              <div class="flex min-h-[280px] flex-col gap-3 overflow-y-auto p-4 lg:min-h-[420px]">
                <div>
                  <label class="mb-1 block text-sm text-body">名称</label>
                  <input v-model="form.name" class="input w-full" placeholder="模板名称" />
                </div>
                <div>
                  <label class="mb-1 block text-sm text-body">分类</label>
                  <input v-model="form.category" class="input w-full" placeholder="如：公众号、知乎" />
                </div>
                <div>
                  <label class="mb-1 block text-sm text-body">描述（可选）</label>
                  <input v-model="form.description" class="input w-full" placeholder="简短说明" />
                </div>
                <div class="flex min-h-0 flex-1 flex-col">
                  <label class="mb-1 block text-sm text-body">HTML</label>
                  <textarea
                    v-model="form.html_content"
                    class="min-h-[200px] flex-1 w-full resize-y rounded-lg border border-divider bg-card px-3 py-2 font-mono text-xs leading-relaxed focus:border-primary-500 focus:outline-none"
                    spellcheck="false"
                    placeholder="完整 HTML 文档或片段"
                  />
                </div>
              </div>
              <div class="flex min-h-[280px] flex-col bg-gray-50 dark:bg-gray-900/50 lg:min-h-[420px]">
                <div class="border-b border-divider px-4 py-2 text-xs font-medium text-hint">实时预览</div>
                <div class="min-h-0 flex-1 overflow-hidden p-3">
                  <iframe
                    class="h-full min-h-[240px] w-full rounded-lg border border-divider bg-white dark:bg-gray-950"
                    title="编辑预览"
                    :srcdoc="form.html_content"
                    :sandbox="iframeSandbox"
                  />
                </div>
              </div>
            </div>
            <div class="flex justify-end gap-2 px-4 py-3">
              <button type="button" class="btn btn-secondary" :disabled="saving" @click="showEditor = false">
                取消
              </button>
              <button
                type="button"
                class="btn btn-primary"
                :disabled="saving"
                @click="save"
              >
                <Loader2 v-if="saving" class="h-4 w-4 animate-spin" />
                {{ saving ? '保存中…' : '保存' }}
              </button>
            </div>
          </template>
        </div>
      </div>
    </Teleport>

    <!-- Full preview -->
    <Teleport to="body">
      <div
        v-if="showPreview && previewTarget"
        class="fixed inset-0 z-50 flex flex-col bg-black/50"
        @click.self="showPreview = false"
      >
        <div class="flex flex-1 flex-col overflow-hidden bg-card m-4 rounded-xl shadow-2xl max-w-6xl mx-auto w-full">
          <div class="flex items-center justify-between border-b border-divider px-4 py-3">
            <div>
              <h3 class="font-semibold text-title">{{ previewTarget.name }}</h3>
              <p class="text-xs text-hint">{{ previewTarget.category }}</p>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" class="btn btn-secondary text-sm" @click="openEdit(previewTarget); showPreview = false">
                编辑
              </button>
              <button
                type="button"
                class="rounded-lg p-2 text-hint hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="关闭预览"
                @click="showPreview = false"
              >
                <X class="h-5 w-5" />
              </button>
            </div>
          </div>
          <div class="min-h-0 flex-1 overflow-auto p-3">
            <iframe
              class="h-full min-h-[60vh] w-full rounded-lg border border-divider bg-white"
              title="完整预览"
              :srcdoc="previewTarget.html_content"
              :sandbox="iframeSandbox"
            />
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Delete confirm -->
    <Teleport to="body">
      <div
        v-if="showDeleteConfirm && deleteTarget"
        class="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
        @click.self="cancelDelete"
      >
        <div class="card card-raised w-full max-w-md p-6">
          <h3 class="text-lg font-semibold text-title">删除模板</h3>
          <p class="mt-2 text-sm text-body">
            确定删除「{{ deleteTarget.name }}」？此操作不可恢复。
          </p>
          <div class="mt-6 flex justify-end gap-2">
            <button type="button" class="btn btn-secondary" @click="cancelDelete">
              取消
            </button>
            <button type="button" class="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-500" @click="confirmDelete">
              删除
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
