<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { ArrowLeft, Save, Download, MessageSquare, History, ListChecks, PanelRightClose, PanelRightOpen } from 'lucide-vue-next'
import type { CollabDocument, CollabUser, CollabComment, CollabVersion, CollabOperation } from '../types'
import TiptapEditor from '../components/collaboration/TiptapEditor.vue'
import CommentPanel from '../components/collaboration/CommentPanel.vue'
import OperationHistory from '../components/collaboration/OperationHistory.vue'
import VersionHistory from '../components/collaboration/VersionHistory.vue'

const route = useRoute()
const router = useRouter()
const docId = computed(() => Number(route.params.id))

const doc = ref<CollabDocument | null>(null)
const loading = ref(true)
const saving = ref(false)
const editorTitle = ref('')
const currentUser = ref<CollabUser | null>(null)

const panelOpen = ref(true)
const activeTab = ref<'comments' | 'history' | 'versions'>('comments')

const comments = ref<CollabComment[]>([])
const operations = ref<CollabOperation[]>([])
const versions = ref<CollabVersion[]>([])

const onlineUsers = ref<Array<{ id: number; name: string; color: string }>>([])
const inlineCommentText = ref('')
const inlineCommentSelection = ref<{ from: number; to: number } | null>(null)
const scrollToCommentId = ref<number | null>(null)

function onInlineComment(text: string, selection: { from: number; to: number } | null) {
  inlineCommentText.value = text
  inlineCommentSelection.value = selection
  panelOpen.value = true
  activeTab.value = 'comments'
}

function onCommentClick(commentId: number) {
  scrollToCommentId.value = commentId
}

onMounted(async () => {
  const stored = localStorage.getItem('collab_user')
  if (stored) currentUser.value = JSON.parse(stored)
  if (!currentUser.value) {
    try {
      const res = await axios.post('/api/collaboration/users', {
        nickname: '用户' + Math.random().toString(36).substring(2, 6),
      })
      currentUser.value = res.data.data
      localStorage.setItem('collab_user', JSON.stringify(currentUser.value))
    } catch { /* offline */ }
  }

  await loadDocument()
  loading.value = false
  loadComments()
})

async function loadDocument() {
  try {
    const res = await axios.get(`/api/collaboration/documents/${docId.value}`)
    doc.value = res.data.data
    editorTitle.value = doc.value?.title || ''
  } catch { router.push('/collaboration') }
}

async function loadComments() {
  try { const res = await axios.get(`/api/collaboration/documents/${docId.value}/comments`); comments.value = res.data.data || [] } catch {}
}
async function loadOperations() {
  try { const res = await axios.get(`/api/collaboration/documents/${docId.value}/operations`); operations.value = res.data.data?.list || [] } catch {}
}
async function loadVersions() {
  try { const res = await axios.get(`/api/collaboration/documents/${docId.value}/versions`); versions.value = res.data.data || [] } catch {}
}

async function saveTitle() {
  if (!editorTitle.value.trim() || !doc.value) return
  try { await axios.put(`/api/collaboration/documents/${doc.value.id}`, { title: editorTitle.value.trim() }) } catch {}
}

async function saveVersion() {
  if (!doc.value) return
  saving.value = true
  try {
    await axios.post(`/api/collaboration/documents/${doc.value.id}/versions`, {
      snapshot: { title: editorTitle.value, timestamp: new Date().toISOString() },
      user_id: currentUser.value?.id,
    })
    await loadVersions()
    activeTab.value = 'versions'
  } catch {}
  saving.value = false
}

function exportDocument() {
  if (!doc.value) return
  window.open(`/api/collaboration/documents/${doc.value.id}/export`, '_blank')
}

function switchTab(tab: 'comments' | 'history' | 'versions') {
  activeTab.value = tab
  if (!panelOpen.value) panelOpen.value = true
  if (tab === 'comments') loadComments()
  else if (tab === 'history') loadOperations()
  else if (tab === 'versions') loadVersions()
}

function togglePanel() {
  panelOpen.value = !panelOpen.value
}

function onEditorUsersChanged(users: Array<{ id: number; name: string; color: string }>) {
  onlineUsers.value = users
}
</script>

<template>
  <div class="flex flex-col h-full" style="gap: 6px;">
    <!-- Top Bar -->
    <div class="flex items-center justify-between flex-shrink-0 pb-1.5">
      <div class="flex items-center gap-2 min-w-0">
        <button
          class="flex-shrink-0 rounded-md p-1.5 text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          @click="router.push('/collaboration')"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
        </button>
        <input
          v-model="editorTitle"
          class="text-sm font-semibold text-title bg-transparent border-none outline-none min-w-0 w-full placeholder:text-hint/40"
          placeholder="未命名文档"
          @blur="saveTitle"
          @keyup.enter="($event.target as HTMLInputElement).blur()"
        />
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0">
        <div class="flex items-center -space-x-1 mr-2">
          <div
            v-for="u in onlineUsers.slice(0, 4)"
            :key="u.id"
            class="h-6 w-6 rounded-full flex items-center justify-center text-[9px] font-semibold text-white ring-1.5 ring-card"
            :style="{ backgroundColor: u.color }"
            :title="u.name"
          >{{ u.name[0] }}</div>
          <div v-if="onlineUsers.length > 4" class="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-[9px] font-medium text-hint ring-1.5 ring-card">+{{ onlineUsers.length - 4 }}</div>
        </div>
        <button
          class="inline-flex items-center gap-1 rounded-md border border-divider px-2 py-1 text-[11px] text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          @click="saveVersion" :disabled="saving"
        >
          <Save class="h-3 w-3" />{{ saving ? '保存中...' : '版本' }}
        </button>
        <button
          class="inline-flex items-center gap-1 rounded-md border border-divider px-2 py-1 text-[11px] text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          @click="exportDocument"
        >
          <Download class="h-3 w-3" />导出
        </button>
        <button
          class="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px]"
          :class="panelOpen ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'text-hint hover:text-body'"
          @click="togglePanel"
          :title="panelOpen ? '收起面板' : '展开面板'"
        >
          <PanelRightClose v-if="panelOpen" class="h-3.5 w-3.5" />
          <PanelRightOpen v-else class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex-1 flex items-center justify-center">
      <div class="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
    </div>

    <!-- Main Layout -->
    <div v-else class="flex-1 flex gap-0 min-h-0">
      <!-- Editor -->
      <div class="flex-1 min-w-0 rounded-lg border border-divider bg-card overflow-hidden flex flex-col">
        <TiptapEditor
          v-if="doc"
          :doc-id="doc.id"
          :user="currentUser"
          :initial-html="doc.html_blocks?.raw || null"
          :html-preview="doc.html_blocks?.raw || null"
          :comments="comments"
          :scroll-to-comment-id="scrollToCommentId"
          @users-changed="onEditorUsersChanged"
          @addComment="onInlineComment"
        />
      </div>

      <!-- Collapsible Right Panel -->
      <Transition name="slide">
        <div v-if="panelOpen" class="w-[280px] flex-shrink-0 ml-2.5 flex flex-col min-h-0">
          <!-- Tabs -->
          <div class="flex rounded-md bg-gray-100 dark:bg-gray-800 p-0.5 mb-2 flex-shrink-0">
            <button
              v-for="tab in [
                { id: 'comments' as const, label: '评论', icon: MessageSquare },
                { id: 'history' as const, label: '操作', icon: ListChecks },
                { id: 'versions' as const, label: '版本', icon: History },
              ]"
              :key="tab.id"
              class="flex-1 flex items-center justify-center gap-1 rounded-sm py-1 text-[11px] font-medium transition-all"
              :class="activeTab === tab.id ? 'bg-card text-title shadow-sm' : 'text-hint hover:text-body'"
              @click="switchTab(tab.id)"
            >
              <component :is="tab.icon" class="h-3 w-3" />
              {{ tab.label }}
            </button>
          </div>

          <!-- Panel Content -->
          <div class="flex-1 min-h-0 overflow-y-auto hide-scrollbar rounded-lg border border-divider bg-card p-2.5">
            <CommentPanel
              v-if="activeTab === 'comments'"
              :doc-id="docId"
              :comments="comments"
              :user="currentUser"
              :prefill-text="inlineCommentText"
              :prefill-selection="inlineCommentSelection"
              @refresh="loadComments(); inlineCommentText = ''; inlineCommentSelection = null"
              @commentClick="onCommentClick"
            />
            <OperationHistory v-else-if="activeTab === 'history'" :operations="operations" />
            <VersionHistory
              v-else-if="activeTab === 'versions'"
              :doc-id="docId"
              :versions="versions"
              :user="currentUser"
              :current-title="editorTitle"
              @refresh="loadDocument(); loadVersions()"
            />
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active { transition: all 0.2s ease; }
.slide-enter-from,
.slide-leave-to { width: 0; opacity: 0; margin-left: 0; overflow: hidden; }
</style>
