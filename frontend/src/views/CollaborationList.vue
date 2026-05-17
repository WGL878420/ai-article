<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { Plus, Search, FileText, Clock, Trash2, Upload } from 'lucide-vue-next'
import type { CollabDocument, CollabUser } from '../types'

const router = useRouter()
const documents = ref<CollabDocument[]>([])
const loading = ref(true)
const searchQuery = ref('')
const showCreateModal = ref(false)
const newDocTitle = ref('')
const currentUser = ref<CollabUser | null>(null)
const uploading = ref(false)
const uploadInput = ref<HTMLInputElement | null>(null)

const filteredDocs = computed(() => {
  if (!searchQuery.value) return documents.value
  return documents.value.filter(d => d.title.includes(searchQuery.value))
})

onMounted(async () => {
  await Promise.all([loadDocuments(), ensureUser()])
  loading.value = false
})

async function ensureUser() {
  try {
    const stored = localStorage.getItem('collab_user')
    if (stored) { currentUser.value = JSON.parse(stored); return }
    const res = await axios.post('/api/collaboration/users', {
      nickname: '用户' + Math.random().toString(36).substring(2, 6),
    })
    currentUser.value = res.data.data
    localStorage.setItem('collab_user', JSON.stringify(currentUser.value))
  } catch { /* offline */ }
}

async function loadDocuments() {
  try {
    const res = await axios.get('/api/collaboration/documents', { params: { pageSize: 200 } })
    documents.value = res.data.data?.list || []
  } catch { /* offline */ }
}

async function createDocument() {
  if (!newDocTitle.value.trim()) return
  try {
    const res = await axios.post('/api/collaboration/documents', {
      title: newDocTitle.value.trim(),
      user_id: currentUser.value?.id,
    })
    documents.value.unshift(res.data.data)
    showCreateModal.value = false
    newDocTitle.value = ''
    router.push({ name: 'collaboration-edit', params: { id: String(res.data.data.id) } })
  } catch (err) {
    console.error('创建文档失败', err)
  }
}

function triggerUpload() {
  uploadInput.value?.click()
}

async function handleFileUpload(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const html = await file.text()

    // Create document first
    const title = file.name.replace(/\.html?$/i, '') || '未命名文档'
    const createRes = await axios.post('/api/collaboration/documents', {
      title,
      user_id: currentUser.value?.id,
    })
    const docId = createRes.data.data.id

    // Upload HTML content
    await axios.post(`/api/collaboration/documents/${docId}/upload-html`, {
      html,
      filename: file.name,
      user_id: currentUser.value?.id,
    })

    documents.value.unshift(createRes.data.data)
    router.push({ name: 'collaboration-edit', params: { id: String(docId) } })
  } catch (err) {
    console.error('上传失败', err)
    alert('上传文件失败，请重试')
  } finally {
    uploading.value = false
    input.value = ''
  }
}

async function deleteDocument(doc: CollabDocument, event: Event) {
  event.stopPropagation()
  event.preventDefault()
  if (!confirm(`确定要删除文档「${doc.title}」吗？`)) return
  try {
    await axios.delete(`/api/collaboration/documents/${doc.id}`)
    documents.value = documents.value.filter(d => d.id !== doc.id)
  } catch { /* offline */ }
}

function formatDate(d: string): string {
  try { return new Date(d).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return d }
}
</script>

<template>
  <div class="max-w-5xl mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold text-title">文档协同</h1>
        <p class="text-sm text-hint mt-0.5">多人实时编辑文档，支持 HTML 上传和 AI 生成</p>
      </div>
      <div class="flex items-center gap-2">
        <!-- Hidden file input -->
        <input
          ref="uploadInput"
          type="file"
          accept=".html,.htm"
          class="hidden"
          @change="handleFileUpload"
        />
        <button
          class="inline-flex items-center gap-2 rounded-lg border border-divider bg-card px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          :disabled="uploading"
          @click="triggerUpload"
        >
          <Upload class="h-4 w-4" />
          {{ uploading ? '上传中...' : '上传 HTML' }}
        </button>
        <button
          class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors shadow-sm"
          @click="showCreateModal = true"
        >
          <Plus class="h-4 w-4" />
          新建文档
        </button>
      </div>
    </div>

    <!-- Search -->
    <div class="relative mb-6">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint/60" />
      <input
        v-model="searchQuery"
        placeholder="搜索文档..."
        class="w-full rounded-lg border border-divider bg-card pl-10 pr-4 py-2.5 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/10 transition-all"
      />
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
    </div>

    <!-- Empty -->
    <div v-else-if="filteredDocs.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
      <div class="mb-4 rounded-2xl bg-gray-100 dark:bg-gray-800 p-5">
        <FileText class="h-8 w-8 text-hint/40" />
      </div>
      <h3 class="text-sm font-medium text-title mb-1">
        {{ searchQuery ? '未找到匹配的文档' : '还没有协作文档' }}
      </h3>
      <p class="text-xs text-hint mb-4">
        {{ searchQuery ? '试试其他关键词' : '新建空白文档或上传 HTML 文件开始协作' }}
      </p>
      <div v-if="!searchQuery" class="flex items-center gap-2">
        <button
          class="inline-flex items-center gap-2 rounded-lg border border-divider px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          @click="triggerUpload"
        >
          <Upload class="h-4 w-4" />
          上传 HTML
        </button>
        <button
          class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
          @click="showCreateModal = true"
        >
          <Plus class="h-4 w-4" />
          新建文档
        </button>
      </div>
    </div>

    <!-- Document Grid -->
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <router-link
        v-for="doc in filteredDocs"
        :key="doc.id"
        :to="{ name: 'collaboration-edit', params: { id: String(doc.id) } }"
        class="group relative block rounded-xl border border-divider bg-card p-5 hover:border-primary-400/40 hover:shadow-lg hover:shadow-primary-500/5 transition-all duration-200"
      >
        <div class="flex items-start gap-3 mb-3">
          <div class="flex-shrink-0 rounded-lg bg-primary-50 dark:bg-primary-900/30 p-2.5">
            <FileText class="h-5 w-5 text-primary-600" />
          </div>
          <div class="min-w-0 flex-1">
            <h3 class="text-sm font-semibold text-title truncate">{{ doc.title }}</h3>
            <div class="flex items-center gap-2 mt-1.5">
              <span class="inline-flex items-center gap-1 text-[11px] text-hint">
                <Clock class="h-3 w-3" />
                {{ formatDate(doc.updatedAt) }}
              </span>
              <span v-if="doc.html_blocks?.raw" class="inline-flex items-center rounded bg-amber-100 dark:bg-amber-900/30 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">
                HTML
              </span>
            </div>
          </div>
        </div>

        <!-- Creator -->
        <div class="flex items-center justify-between">
          <div v-if="doc.creator" class="flex items-center gap-2">
            <span
              class="inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold text-white"
              :style="{ backgroundColor: doc.creator.avatar_color }"
            >
              {{ doc.creator.nickname[0] }}
            </span>
            <span class="text-[11px] text-hint truncate max-w-[80px]">{{ doc.creator.nickname }}</span>
          </div>
          <button
            class="opacity-0 group-hover:opacity-100 rounded-md p-1.5 text-hint hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
            @click.prevent="(e: Event) => deleteDocument(doc, e)"
          >
            <Trash2 class="h-3.5 w-3.5" />
          </button>
        </div>
      </router-link>
    </div>

    <!-- Create Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showCreateModal = false" />
          <div class="relative w-full max-w-sm rounded-2xl bg-card border border-divider shadow-2xl p-6">
            <h2 class="text-base font-semibold text-title mb-4">新建文档</h2>
            <input
              v-model="newDocTitle"
              placeholder="输入文档标题..."
              class="w-full rounded-lg border border-divider bg-canvas px-3 py-2.5 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/10 transition-all mb-4"
              @keyup.enter="createDocument"
            />
            <div class="flex items-center justify-end gap-2">
              <button
                class="rounded-lg px-4 py-2 text-sm text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                @click="showCreateModal = false"
              >
                取消
              </button>
              <button
                class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50"
                :disabled="!newDocTitle.trim()"
                @click="createDocument"
              >
                创建
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
</style>
