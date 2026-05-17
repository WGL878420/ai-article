<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import hljs from 'highlight.js'
import { ArrowLeft, FolderGit2, FileText, ChevronRight, ChevronDown, Search, RefreshCw, Save, Code2, Database, Hash, RotateCcw, AlertCircle, Pencil } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const projectId = computed(() => Number(route.params.id))

const project = ref<any>(null)
const loading = ref(true)
const fileTree = ref<any[]>([])
const expandedDirs = ref<Set<string>>(new Set(['src']))

// Editor state
const selectedFile = ref<string | null>(null)
const fileContent = ref('')
const fileLanguage = ref('')
const editContent = ref('')
const isEditing = ref(false)
const saving = ref(false)

// Index state
const indexing = ref(false)
const indexProgress = ref({ percent: 0, phase: '', text: '', done: 0, total: 0, symbols_found: 0 })
const searchQuery = ref('')
const searchResults = ref<any[]>([])
const searchFileMatches = ref<string[]>([])

const contextContent = ref('')
const showContextModal = ref(false)

async function viewIndexFile() {
  try {
    const res = await axios.get(`/api/projects/${projectId.value}/index-file`)
    contextContent.value = res.data.data.content
    showContextModal.value = true
  } catch { alert('索引文件不存在，请先构建索引') }
}

// Re-clone state
const showRecloneModal = ref(false)
const recloneUsername = ref('')
const recloneToken = ref('')
const recloneIsPrivate = ref(false)
const recloning = ref(false)
const recloneLogs = ref('')

// Edit state
const showEditPanel = ref(false)
const editName = ref('')
const editUrl = ref('')
const editBranch = ref('')
const savingEdit = ref(false)
onMounted(async () => {
  await loadProject()
  await loadTree()
  loading.value = false
})

async function loadProject() {
  try { const res = await axios.get(`/api/projects/${projectId.value}`); project.value = res.data.data } catch { router.push('/projects') }
}

async function loadTree() {
  try { const res = await axios.get(`/api/projects/${projectId.value}/tree`); fileTree.value = res.data.data || [] } catch {}
}

function toggleDir(dir: string) {
  if (expandedDirs.value.has(dir)) expandedDirs.value.delete(dir)
  else expandedDirs.value.add(dir)
}

async function openFile(filePath: string) {
  selectedFile.value = filePath
  try {
    const res = await axios.get(`/api/projects/${projectId.value}/file`, { params: { path: filePath } })
    fileContent.value = res.data.data.content
    fileLanguage.value = res.data.data.language
    editContent.value = res.data.data.content
    isEditing.value = false
  } catch { fileContent.value = '// 读取失败'; fileLanguage.value = '' }
}

async function saveFile() {
  if (!selectedFile.value) return
  saving.value = true
  try {
    await axios.put(`/api/projects/${projectId.value}/file`, { path: selectedFile.value, content: editContent.value })
    fileContent.value = editContent.value
    isEditing.value = false
  } catch { alert('保存失败') }
  saving.value = false
}

async function buildIndex() {
  indexing.value = true
  indexProgress.value = { percent: 0, phase: '', text: '正在启动索引...', done: 0, total: 0, symbols_found: 0 }

  fetch(`/api/projects/${projectId.value}/index`, { method: 'POST' }).then(async (response) => {
    const reader = response.body?.getReader()
    if (!reader) return
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      const lines = text.split('\n').filter(l => l.startsWith('data: '))
      for (const line of lines) {
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'progress') {
            indexProgress.value = {
              percent: data.percent || 0,
              phase: data.phase || '',
              text: data.text || '',
              done: data.done || 0,
              total: data.total || 0,
              symbols_found: data.symbols_found || 0,
            }
          } else if (data.type === 'done') {
            indexing.value = false
            await loadProject()
          } else if (data.type === 'error') {
            indexing.value = false
            alert(data.text)
          }
        } catch {}
      }
    }
  }).catch(() => { indexing.value = false })
}

async function searchCode() {
  if (!searchQuery.value.trim()) { searchResults.value = []; searchFileMatches.value = []; return }
  try {
    const res = await axios.get(`/api/projects/${projectId.value}/search`, { params: { q: searchQuery.value } })
    searchResults.value = res.data.data.symbols || []
    searchFileMatches.value = res.data.data.fileMatches || []
  } catch {}
}

const kindIcon: Record<string, any> = {
  function: Code2, class: Database, method: Code2, interface: Database, type: Hash, variable: FileText,
}

function openEditPanel() {
  editName.value = project.value?.name || ''
  editUrl.value = project.value?.git_url || ''
  editBranch.value = project.value?.branch || 'main'
  showEditPanel.value = true
}

async function saveProjectEdit() {
  savingEdit.value = true
  try {
    const res = await axios.put(`/api/projects/${projectId.value}`, {
      name: editName.value,
      git_url: editUrl.value || null,
      branch: editBranch.value || 'main',
    })
    project.value = res.data.data
    showEditPanel.value = false
  } catch { alert('保存失败') }
  savingEdit.value = false
}

function startReclone() {
  recloneUsername.value = ''
  recloneToken.value = ''
  recloneIsPrivate.value = false
  recloning.value = false
  recloneLogs.value = ''
  showRecloneModal.value = true
}

async function doReclone() {
  const username = recloneIsPrivate.value ? recloneUsername.value : ''
  const token = recloneIsPrivate.value ? recloneToken.value : ''

  recloning.value = true
  recloneLogs.value = '正在克隆...\n'

  try {
    const res = await fetch(`/api/projects/${projectId.value}/clone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, token }),
    })

    const reader = res.body?.getReader()
    if (!reader) { recloning.value = false; return }
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      const lines = text.split('\n').filter(l => l.startsWith('data: '))
      for (const line of lines) {
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'log') recloneLogs.value += data.text
          else if (data.type === 'done') {
            recloneLogs.value += '\n' + data.text + '\n'
            if (data.success) {
              await loadProject()
              await loadTree()
              recloning.value = false
              setTimeout(() => showRecloneModal.value = false, 800)
            } else {
              recloning.value = false
            }
          }
        } catch {}
      }
    }
  } catch (e: any) {
    recloneLogs.value += `\n错误: ${e.message}\n`
  }
  recloning.value = false
}

function renderCode(content: string, lang: string): string {
  try {
    const result = hljs.highlight(content, { language: lang || 'plaintext' })
    return result.value
  } catch { return content }
}

</script>

<template>
  <div class="flex flex-col absolute inset-0">
    <!-- Top Bar -->
    <div class="flex items-center justify-between px-3 py-2 border-b border-divider bg-card flex-shrink-0">
      <div class="flex items-center gap-2 min-w-0">
        <button class="p-1 text-hint hover:text-body rounded" @click="router.push('/projects')"><ArrowLeft class="h-4 w-4" /></button>
        <FolderGit2 class="h-4 w-4 text-primary-600 flex-shrink-0" />
        <span class="text-sm font-semibold text-title truncate">{{ project?.name }}</span>
        <span
          class="text-[10px] px-1.5 py-0.5 rounded font-medium"
          :class="project?.status === 'ready' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : project?.status === 'cloning' ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'"
        >
          {{ project?.status === 'ready' ? '就绪' : project?.status === 'cloning' ? '克隆中' : '失败' }}
        </span>
      </div>
      <div class="flex items-center gap-2">
        <button class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] border border-divider text-body hover:bg-gray-50 dark:hover:bg-gray-800" @click="openEditPanel"><Pencil class="h-3 w-3" /> 编辑</button>
        <button v-if="project?.git_url && project?.status !== 'cloning'" class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] border border-divider text-body hover:bg-gray-50 dark:hover:bg-gray-800" @click="startReclone"><RotateCcw class="h-3 w-3" /> 重新拉取</button>
        <button class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] border border-divider text-body hover:bg-gray-50 dark:hover:bg-gray-800" @click="buildIndex" :disabled="indexing">
          <RefreshCw class="h-3 w-3" :class="indexing ? 'animate-spin' : ''" />
          {{ indexing ? '索引中...' : (project?.indexed ? '重建索引' : '构建索引') }}
        </button>
        <span v-if="project?.indexed" class="text-[10px] text-hint">{{ project?.symbol_count }} 符号</span>
        <button v-if="project?.indexed" class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] border border-divider text-body hover:bg-gray-50 dark:hover:bg-gray-800" @click="viewIndexFile">查看索引</button>
      </div>
    </div>

    <!-- Indexing Progress Bar -->
    <div v-if="indexing" class="flex-shrink-0 px-3 py-2 bg-blue-50/50 dark:bg-blue-900/10 border-b border-blue-200 dark:border-blue-800">
      <div class="flex items-center justify-between mb-1">
        <div class="flex items-center gap-2">
          <RefreshCw class="h-3 w-3 animate-spin text-blue-600" />
          <span class="text-[11px] font-medium text-blue-700 dark:text-blue-400">{{ indexProgress.text }}</span>
        </div>
        <span class="text-[10px] text-blue-600">{{ indexProgress.percent }}%</span>
      </div>
      <div class="h-2 rounded-full bg-blue-200 dark:bg-blue-800 overflow-hidden">
        <div class="h-full rounded-full bg-blue-600 transition-all duration-300" :style="{ width: indexProgress.percent + '%' }" />
      </div>
      <div v-if="indexProgress.done > 0" class="flex items-center gap-4 mt-1 text-[10px] text-blue-600/70">
        <span>{{ indexProgress.done }}/{{ indexProgress.total }} 文件</span>
        <span>{{ indexProgress.symbols_found }} 符号</span>
      </div>
    </div>

    <div v-if="loading" class="flex-1 flex items-center justify-center"><div class="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" /></div>

    <!-- Error / Empty state -->
    <div v-else-if="project?.status === 'error'" class="flex-1 flex items-center justify-center p-6">
      <div class="max-w-sm text-center">
        <AlertCircle class="h-10 w-10 text-red-400 mx-auto mb-3" />
        <h3 class="text-sm font-semibold text-title mb-2">克隆失败</h3>
        <p class="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2 mb-4 font-mono">{{ project.error_message }}</p>
        <div class="flex items-center justify-center gap-2">
          <button class="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700" @click="startReclone">
            <RotateCcw class="h-4 w-4" /> 重新拉取
          </button>
          <button class="inline-flex items-center gap-1.5 rounded-lg border border-divider px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800" @click="openEditPanel">
            <Pencil class="h-4 w-4" /> 编辑信息
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="!project?.git_url" class="flex-1 flex items-center justify-center p-6">
      <div class="max-w-sm text-center">
        <FolderGit2 class="h-10 w-10 text-hint/30 mx-auto mb-3" />
        <h3 class="text-sm font-semibold text-title mb-2">空项目</h3>
        <p class="text-xs text-hint mb-4">该项目没有关联 Git 仓库。可以通过编辑添加仓库地址。</p>
        <button class="rounded-lg border border-divider px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800" @click="openEditPanel">
          <Pencil class="h-4 w-4 inline mr-1.5" />编辑项目
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div v-else class="flex-1 flex min-h-0">
      <!-- File Tree Panel -->
      <div class="w-[240px] flex-shrink-0 border-r border-divider bg-card overflow-y-auto hide-scrollbar">
        <div class="p-2 text-[11px] font-medium text-hint border-b border-divider">文件</div>
        <div class="py-1">
          <div v-for="item in fileTree" :key="item.path">
            <!-- Directory -->
            <div v-if="item.type === 'directory'" class="cursor-pointer select-none">
              <div class="flex items-center gap-1 px-2 py-0.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs text-body" @click="toggleDir(item.path)">
                <component :is="expandedDirs.has(item.path) ? ChevronDown : ChevronRight" class="h-3 w-3 flex-shrink-0 text-hint" />
                <FolderGit2 class="h-3 w-3 text-amber-500 flex-shrink-0" />
                <span class="truncate">{{ item.name }}</span>
              </div>
              <div v-if="expandedDirs.has(item.path) && item.children" class="pl-3">
                <div v-for="child in item.children" :key="child.path">
                  <div v-if="child.type === 'directory'" class="flex items-center gap-1 px-2 py-0.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs text-body cursor-pointer" @click="toggleDir(child.path)">
                    <component :is="expandedDirs.has(child.path) ? ChevronDown : ChevronRight" class="h-3 w-3 flex-shrink-0 text-hint" />
                    <FolderGit2 class="h-3 w-3 text-amber-500 flex-shrink-0" />
                    <span class="truncate">{{ child.name }}</span>
                  </div>
                  <div
                    v-else
                    class="flex items-center gap-1 pl-5 pr-2 py-0.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs cursor-pointer truncate"
                    :class="selectedFile === child.path ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'text-body'"
                    @click="openFile(child.path)"
                  >
                    <FileText class="h-3 w-3 flex-shrink-0 text-hint" />
                    <span class="truncate">{{ child.name }}</span>
                  </div>
                </div>
              </div>
            </div>
            <!-- Root file -->
            <div
              v-else
              class="flex items-center gap-1 px-2 py-0.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs cursor-pointer truncate"
              :class="selectedFile === item.path ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'text-body'"
              @click="openFile(item.path)"
            >
              <FileText class="h-3 w-3 flex-shrink-0 text-hint" />
              <span class="truncate">{{ item.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Code Editor Panel -->
      <div class="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]">
        <template v-if="selectedFile">
          <div class="flex items-center justify-between px-3 py-1.5 bg-[#252526] border-b border-[#3c3c3c] flex-shrink-0">
            <div class="flex items-center gap-2">
              <FileText class="h-3.5 w-3.5 text-gray-400" />
              <span class="text-xs text-gray-300">{{ selectedFile }}</span>
            </div>
            <div class="flex items-center gap-1">
              <button v-if="!isEditing" class="rounded px-2 py-0.5 text-[11px] text-gray-400 hover:text-white hover:bg-[#3c3c3c]" @click="isEditing = true">编辑</button>
              <template v-else>
                <button class="rounded px-2 py-0.5 text-[11px] text-gray-400 hover:text-white hover:bg-[#3c3c3c]" @click="isEditing = false; editContent = fileContent">取消</button>
                <button class="rounded px-2 py-0.5 text-[11px] bg-primary-600 text-white hover:bg-primary-700 flex items-center gap-1" @click="saveFile" :disabled="saving"><Save class="h-3 w-3" />{{ saving ? '保存中' : '保存' }}</button>
              </template>
            </div>
          </div>
          <div class="flex-1 overflow-auto">
            <textarea
              v-if="isEditing"
              v-model="editContent"
              class="w-full h-full bg-[#1e1e1e] text-gray-200 font-mono text-sm p-4 resize-none outline-none border-none"
              spellcheck="false"
            />
            <pre v-else class="p-4 m-0 text-gray-200 font-mono text-sm overflow-auto h-full"><code v-html="renderCode(fileContent, fileLanguage)"></code></pre>
          </div>
        </template>
        <div v-else class="flex-1 flex items-center justify-center">
          <div class="text-center">
            <Code2 class="h-8 w-8 text-gray-600 mx-auto mb-2" />
            <p class="text-xs text-gray-500">从左侧选择文件查看</p>
            <p class="text-[10px] text-gray-600 mt-1">或搜索项目符号</p>
          </div>
        </div>
      </div>

      <!-- Index Panel -->
      <div class="w-[280px] flex-shrink-0 border-l border-divider bg-card flex flex-col">
        <div class="p-2 text-[11px] font-medium text-hint border-b border-divider flex-shrink-0">索引</div>
        <div class="p-2 flex-shrink-0">
          <div class="relative">
            <Search class="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-hint/60" />
            <input v-model="searchQuery" @input="searchCode" placeholder="搜索符号..." class="w-full rounded-md border border-divider bg-canvas pl-7 pr-3 py-1.5 text-[11px] text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50" />
          </div>
        </div>
        <div class="flex-1 overflow-y-auto hide-scrollbar">
          <div v-if="!project?.indexed && searchResults.length === 0" class="p-3 text-center">
            <p class="text-[11px] text-hint mb-2">尚未构建索引</p>
            <button class="rounded-lg bg-primary-600 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-primary-700" @click="buildIndex">构建索引</button>
          </div>
          <div v-else-if="searchResults.length > 0" class="divide-y divide-divider/50">
            <div
              v-for="s in searchResults.slice(0, 100)"
              :key="s.id"
              class="px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
              @click="openFile(s.file_path)"
            >
              <div class="flex items-center gap-1.5">
                <component :is="kindIcon[s.kind] || FileText" class="h-3 w-3" :class="s.kind === 'function' ? 'text-purple-500' : s.kind === 'class' ? 'text-amber-500' : 'text-blue-500'" />
                <span class="text-xs font-medium text-title">{{ s.name }}</span>
                <span class="text-[10px] text-hint">{{ s.kind }}</span>
              </div>
              <p class="text-[10px] text-hint mt-0.5 truncate">{{ s.file_path }}:{{ s.line }}</p>
              <p v-if="s.signature" class="text-[10px] text-hint/60 font-mono mt-0.5 truncate">{{ s.signature }}</p>
            </div>
          </div>
          <div v-else class="p-3 text-center text-[11px] text-hint">输入关键词搜索符号</div>
        </div>
      </div>
    </div>
  </div>

  <!-- Re-clone Progress Modal -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="showRecloneModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showRecloneModal = false" />
        <div class="relative w-full max-w-md rounded-2xl bg-card border border-divider shadow-2xl p-6">
          <h2 class="text-base font-semibold text-title mb-3">重新拉取</h2>
          <p class="text-xs text-hint mb-4 font-mono truncate">{{ project?.git_url }}</p>

          <template v-if="!recloning">
            <label class="flex items-center gap-2 cursor-pointer select-none mb-3">
              <input v-model="recloneIsPrivate" type="checkbox" class="rounded" />
              <span class="text-[11px] text-hint">私有仓库 (需要认证)</span>
            </label>
            <div v-if="recloneIsPrivate" class="space-y-3 mb-3">
              <input v-model="recloneUsername" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none" placeholder="用户名 / 组织名" />
              <input v-model="recloneToken" type="password" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none" placeholder="Personal Access Token" />
              <p class="text-[10px] text-hint/60">仅用于本次拉取，不会保存</p>
            </div>
            <div class="flex items-center justify-end gap-2 mt-4">
              <button class="rounded-lg px-4 py-2 text-sm text-hint hover:text-body" @click="showRecloneModal = false">取消</button>
              <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700" @click="doReclone">开始拉取</button>
            </div>
          </template>
          <template v-else>
            <div class="rounded-lg bg-gray-950 text-emerald-400 p-3 font-mono text-[10px] max-h-32 overflow-y-auto whitespace-pre-wrap">{{ recloneLogs || '准备中...' }}</div>
            <div class="flex items-center justify-end gap-2 mt-4">
              <div class="flex items-center gap-2 text-sm text-hint">
                <RefreshCw class="h-4 w-4 animate-spin" /> 拉取中...
              </div>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- Edit Panel -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="showEditPanel" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showEditPanel = false" />
        <div class="relative w-full max-w-md rounded-2xl bg-card border border-divider shadow-2xl p-6">
          <h2 class="text-base font-semibold text-title mb-4">编辑项目</h2>
          <div class="space-y-3">
            <div>
              <label class="text-[11px] font-medium text-hint mb-1 block">项目名称</label>
              <input v-model="editName" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none focus:border-primary-500/50" />
            </div>
            <div>
              <label class="text-[11px] font-medium text-hint mb-1 block">Git 仓库地址</label>
              <input v-model="editUrl" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none focus:border-primary-500/50" placeholder="https://github.com/user/repo.git" />
            </div>
            <div>
              <label class="text-[11px] font-medium text-hint mb-1 block">分支</label>
              <input v-model="editBranch" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none focus:border-primary-500/50" placeholder="main" />
            </div>
          </div>
          <div class="flex items-center justify-end gap-2 mt-4">
            <button class="rounded-lg px-4 py-2 text-sm text-hint hover:text-body" @click="showEditPanel = false">取消</button>
            <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50" @click="saveProjectEdit" :disabled="savingEdit">{{ savingEdit ? '保存中...' : '保存' }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- Index Content Modal -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="showContextModal" class="fixed inset-0 z-60 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="showContextModal = false" />
        <div class="relative w-full max-w-3xl max-h-[80vh] rounded-2xl bg-card border border-divider shadow-2xl flex flex-col">
          <div class="flex items-center justify-between px-5 py-4 border-b border-divider flex-shrink-0">
            <h2 class="text-base font-semibold text-title">索引内容 — .aiarticle-context.md</h2>
            <button class="p-1 text-hint hover:text-body rounded" @click="showContextModal = false">✕</button>
          </div>
          <div class="flex-1 overflow-y-auto p-5">
            <pre class="text-sm text-body font-mono whitespace-pre-wrap leading-relaxed">{{ contextContent }}</pre>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
