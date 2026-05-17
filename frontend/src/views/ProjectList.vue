<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { FolderGit2, Plus, Search, Trash2, Loader2, GitBranch, AlertCircle, RotateCcw, Pencil, Key, Brain, Sparkles, Download, Eye, Microscope } from 'lucide-vue-next'

import { useAiIndexStore } from '../stores/aiIndex'

const router = useRouter()
const aiIndex = useAiIndexStore()
const projects = ref<any[]>([])
const loading = ref(true)
const searchQuery = ref('')
const showCreateModal = ref(false)
const cloneUrl = ref('')
const cloneName = ref('')
const cloneBranch = ref('main')
const cloneUsername = ref('')
const cloneToken = ref('')
const cloneIsPrivate = ref(false)
const cloneLogs = ref<Record<number, string>>({})
const cloningMap = ref<Record<number, boolean>>({})

const filteredProjects = ref<any[]>([])
function filterProjects() {
  const q = searchQuery.value.toLowerCase()
  filteredProjects.value = projects.value.filter((p: any) =>
    !q || p.name.toLowerCase().includes(q) || (p.git_url || '').toLowerCase().includes(q)
  )
}

// Edit state
const showEditModal = ref(false)
const editingProject = ref<any>(null)
const editName = ref('')
const editUrl = ref('')
const editBranch = ref('')
const editUsername = ref('')
const editToken = ref('')
const editIsPrivate = ref(false)

// Re-clone modal state
const showRecloneModal = ref(false)
const recloneProject = ref<any>(null)
const recloneUsername = ref('')
const recloneToken = ref('')
const recloneIsPrivate = ref(false)
const recloneLoading = ref(false)

// Git pull state
const pullingMap = ref<Record<number, boolean>>({})
const pullLogs = ref<Record<number, string>>({})

// Preview state
const showPreviewModal = ref(false)
const previewProject = ref<any>(null)
const previewContent = ref<{ repo_map?: string; explain?: string; has_map: boolean; has_explain: boolean } | null>(null)
const previewLoading = ref(false)
const previewTab = ref<'map' | 'explain'>('map')

// Global credentials
const showCredsModal = ref(false)
const credsUsername = ref('')
const credsToken = ref('')
const credsHasSaved = ref(false)
const credsSaving = ref(false)

async function reClone(p: any, e: Event) {
  e.stopPropagation(); e.preventDefault()
  recloneProject.value = p
  recloneUsername.value = ''
  recloneToken.value = ''
  recloneIsPrivate.value = false
  recloneLoading.value = false
  showRecloneModal.value = true
}

async function doReclone() {
  if (!recloneProject.value) return
  const p = recloneProject.value
  const username = recloneIsPrivate.value ? recloneUsername.value : ''
  const token = recloneIsPrivate.value ? recloneToken.value : ''
  recloneLoading.value = true
  cloningMap.value[p.id] = true
  cloneLogs.value[p.id] = '正在克隆...\n'
  showRecloneModal.value = false

  try {
    const response = await fetch(`/api/projects/${p.id}/clone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, token }),
    })
    const reader = response.body?.getReader()
    if (!reader) { cloningMap.value[p.id] = false; recloneLoading.value = false; return }
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      const lines = text.split('\n').filter(l => l.startsWith('data: '))
      for (const line of lines) {
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'log') cloneLogs.value[p.id] += data.text
          else if (data.type === 'done') {
            cloneLogs.value[p.id] += '\n' + data.text + '\n'
            cloningMap.value[p.id] = false
            recloneLoading.value = false
            await loadProjects()
          }
        } catch {}
      }
    }
  } catch (err: any) {
    cloneLogs.value[p.id] += `\n错误: ${err.message}\n`
    cloningMap.value[p.id] = false
    recloneLoading.value = false
  }
}

async function openCreateModal() {
  try {
    const res = await axios.get('/api/projects/credentials')
    if (res.data.code === 200 && res.data.data.has_token) {
      cloneUsername.value = res.data.data.username || ''
      cloneIsPrivate.value = true
    }
  } catch {}
  showCreateModal.value = true
}

async function openCredsModal() {
  try {
    const res = await axios.get('/api/projects/credentials')
    if (res.data.code === 200) {
      credsUsername.value = res.data.data.username || ''
      credsHasSaved.value = res.data.data.has_token
    }
  } catch {}
  showCredsModal.value = true
}

async function saveCredentials() {
  credsSaving.value = true
  try {
    await axios.put('/api/projects/credentials', {
      username: credsUsername.value,
      token: credsToken.value,
    })
    credsHasSaved.value = true
    credsToken.value = ''
    showCredsModal.value = false
  } catch { alert('保存失败') }
  credsSaving.value = false
}

async function clearCredentials() {
  if (!confirm('清除全局 Git 凭证？')) return
  await axios.delete('/api/projects/credentials')
  credsUsername.value = ''
  credsHasSaved.value = false
  showCredsModal.value = false
}

onMounted(async () => { await loadProjects(); loading.value = false })

async function loadProjects() {
  try {
    const res = await axios.get('/api/projects')
    projects.value = res.data.data || []
    filterProjects()
    for (const p of projects.value) {
      if (p.has_ai_docs) aiIndex.getJob(p.id).success = true
      else if (aiIndex.getJob(p.id).status === 'running') continue
      aiIndex.refreshStatus(p.id)
    }
  } catch {}
}

function openProject(p: any) { router.push(`/projects/${p.id}`) }

async function createProject() {
  try {
    const res = await axios.post('/api/projects', { name: cloneName.value || '新项目', git_url: cloneUrl.value || null, branch: cloneBranch.value })
    const project = res.data.data
    projects.value.unshift(project)
    filterProjects()
    showCreateModal.value = false
    cloneUrl.value = ''; cloneName.value = ''; cloneBranch.value = 'main'
    cloneUsername.value = ''; cloneToken.value = ''; cloneIsPrivate.value = false
    if (project.git_url) startClone(project)
    else router.push(`/projects/${project.id}`)
  } catch { alert('创建失败') }
}

function startClone(project: any) {
  cloningMap.value[project.id] = true
  cloneLogs.value[project.id] = ''

  fetch(`/api/projects/${project.id}/clone`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: cloneUsername.value,
      token: cloneToken.value,
    }),
  }).then(async (response) => {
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
          if (data.type === 'log') cloneLogs.value[project.id] += data.text
          else if (data.type === 'done') {
            cloneLogs.value[project.id] += '\n' + data.text + '\n'
            cloningMap.value[project.id] = false
            await loadProjects()
          }
        } catch {}
      }
    }
  }).catch(() => { cloningMap.value[project.id] = false })
}

async function pullProject(p: any, e: Event) {
  e.stopPropagation(); e.preventDefault()
  pullingMap.value[p.id] = true
  pullLogs.value[p.id] = ''

  try {
    const response = await fetch(`/api/projects/${p.id}/pull`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
    const reader = response.body?.getReader()
    if (!reader) { pullingMap.value[p.id] = false; return }
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      const lines = text.split('\n').filter(l => l.startsWith('data: '))
      for (const line of lines) {
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'log') pullLogs.value[p.id] += data.text
          else if (data.type === 'done') {
            pullLogs.value[p.id] += '\n' + data.text + '\n'
            pullingMap.value[p.id] = false
          }
        } catch {}
      }
    }
  } catch (err: any) {
    pullLogs.value[p.id] = `错误: ${err.message}`
    pullingMap.value[p.id] = false
  }
}

async function startAiIndex(p: any, e: Event) {
  e.stopPropagation(); e.preventDefault()
  await aiIndex.startIndex(p.id)
}

async function startDeepIndex(p: any, e: Event) {
  e.stopPropagation(); e.preventDefault()
  const job = aiIndex.getJob(p.id)
  if (job.status === 'running') return

  job.status = 'running'
  job.phase = 'deep'
  job.text = '启动深度分析...'
  job.percent = 0

  try {
    await axios.post(`/api/projects/${p.id}/deep-index`)
    // Poll status every 5 seconds
    const timer = setInterval(async () => {
      try {
        const res = await axios.get(`/api/projects/${p.id}/deep-index/status`)
        const data = res.data.data
        if (!data) return
        if (data.status === 'done') {
          job.status = 'done'
          job.success = true
          job.text = `🔬 深度分析完成 (${((data.size || 0) / 1024).toFixed(1)} KB)`
          job.percent = 100
          clearInterval(timer)
          await loadProjects()
        } else if (data.status === 'error') {
          job.status = 'error'
          job.text = data.text || '深度分析失败'
          clearInterval(timer)
        } else if (data.status === 'running') {
          job.text = data.text || '分析中...'
          job.percent = Math.round((data.step || 0) / (data.total || 5) * 100)
        }
      } catch { clearInterval(timer) }
    }, 5000)
  } catch {
    job.status = 'error'
    job.text = '启动失败'
  }
}

async function openPreview(p: any, e: Event) {
  e.stopPropagation(); e.preventDefault()
  previewProject.value = p
  previewContent.value = null
  previewLoading.value = true
  previewTab.value = 'map'
  showPreviewModal.value = true

  try {
    const res = await axios.get(`/api/projects/${p.id}/ai-index/preview`)
    previewContent.value = res.data.data
  } catch {
    previewContent.value = null
  }
  previewLoading.value = false
}

async function deleteProject(p: any, e: Event) {
  e.stopPropagation(); e.preventDefault()
  if (!confirm(`删除项目「${p.name}」及本地文件？`)) return
  try { await axios.delete(`/api/projects/${p.id}`); projects.value = projects.value.filter(x => x.id !== p.id); filterProjects() } catch {}
}

function openEditModal(p: any, e: Event) {
  e.stopPropagation(); e.preventDefault()
  editingProject.value = p
  editName.value = p.name
  editUrl.value = p.git_url || ''
  editBranch.value = p.branch || 'main'
  editUsername.value = ''
  editToken.value = ''
  editIsPrivate.value = false
  showEditModal.value = true
}

async function saveEdit() {
  if (!editingProject.value) return
  try {
    const res = await axios.put(`/api/projects/${editingProject.value.id}`, {
      name: editName.value,
      git_url: editUrl.value || null,
      branch: editBranch.value || 'main',
    })
    const idx = projects.value.findIndex((p: any) => p.id === editingProject.value.id)
    if (idx >= 0) projects.value[idx] = res.data.data
    filterProjects()
    showEditModal.value = false
  } catch { alert('保存失败') }
}

function statusLabel(s: string) {
  if (s === 'ready') return '就绪'
  if (s === 'cloning') return '克隆中'
  if (s === 'error') return '失败'
  return s
}
function statusColor(s: string) {
  if (s === 'ready') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (s === 'cloning') return 'bg-blue-50 text-blue-700 border-blue-200'
  return 'bg-red-50 text-red-700 border-red-200'
}
</script>

<template>
  <div class="max-w-5xl mx-auto">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold text-title">项目管理</h1>
        <p class="text-sm text-hint mt-0.5">克隆仓库、浏览代码、构建 AI 索引</p>
      </div>
      <div class="flex items-center gap-2">
        <button
          class="inline-flex items-center gap-1.5 rounded-lg border border-divider px-3 py-2 text-xs text-hint hover:text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          @click="openCredsModal"
          :title="credsHasSaved ? '已保存全局 Git 凭证' : '设置全局 Git 凭证'"
        >
          <Key class="h-3.5 w-3.5" :class="credsHasSaved ? 'text-emerald-500' : ''" />
          Git 凭证
        </button>
        <button
          class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors shadow-sm"
          @click="openCreateModal"
        >
          <Plus class="h-4 w-4" /> 添加项目
        </button>
      </div>
    </div>

    <div class="relative mb-6">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint/60" />
      <input v-model="searchQuery" @input="filterProjects" placeholder="搜索项目..." class="w-full rounded-lg border border-divider bg-card pl-10 pr-4 py-2.5 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/10 transition-all" />
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
    </div>

    <div v-else-if="filteredProjects.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
      <FolderGit2 class="h-8 w-8 text-hint/30 mb-3" />
      <h3 class="text-sm font-medium text-title mb-1">{{ searchQuery ? '未找到匹配项目' : '还没有项目' }}</h3>
      <p class="text-xs text-hint mb-4">{{ searchQuery ? '' : '克隆一个 Git 仓库开始' }}</p>
      <button v-if="!searchQuery" @click="showCreateModal = true" class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors">
        <Plus class="h-4 w-4" /> 添加项目
      </button>
    </div>

    <div v-else class="grid gap-4 sm:grid-cols-2">
      <div v-for="p in filteredProjects" :key="p.id" class="rounded-xl border border-divider bg-card p-5 hover:border-primary-400/40 hover:shadow-lg transition-all duration-200 cursor-pointer" @click="openProject(p)">
        <div class="flex items-start gap-3 mb-3">
          <div class="flex-shrink-0 rounded-lg p-2.5" :class="p.status === 'ready' ? 'bg-emerald-50 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-800'">
            <FolderGit2 class="h-5 w-5" :class="p.status === 'ready' ? 'text-emerald-600' : 'text-gray-500'" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-semibold text-title truncate">{{ p.name }}</h3>
              <span class="inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium" :class="statusColor(p.status)">{{ statusLabel(p.status) }}</span>
            </div>
            <p v-if="p.git_url" class="text-[11px] text-hint mt-1 flex items-center gap-1">
              <GitBranch class="h-3 w-3" /> {{ p.git_url }}
            </p>
            <div v-if="p.indexed || p.has_ai_docs || aiIndex.getJob(p.id).success" class="flex items-center gap-3 mt-1.5 text-[10px] text-hint">
              <span v-if="p.indexed">已索引 {{ p.symbol_count }} 个符号</span>
              <span v-if="p.has_ai_docs || aiIndex.getJob(p.id).success" class="inline-flex items-center gap-1 text-purple-600"><Brain class="h-3 w-3" /> AI 文档</span>
            </div>
            <div v-if="p.status === 'error' && p.error_message" class="mt-2 text-[10px] text-red-500 bg-red-50 dark:bg-red-900/20 rounded px-2 py-1">
              <AlertCircle class="h-3 w-3 inline mr-1" />{{ p.error_message }}
            </div>
          </div>
        </div>

        <!-- Clone log -->
        <div v-if="cloneLogs[p.id]" class="mb-3 rounded-lg bg-gray-950 text-emerald-400 p-3 font-mono text-[10px] max-h-32 overflow-y-auto whitespace-pre-wrap">{{ cloneLogs[p.id] }}</div>

        <!-- Git pull log -->
        <div v-if="pullLogs[p.id]" class="mb-3 rounded-lg bg-gray-950 text-blue-400 p-3 font-mono text-[10px] max-h-32 overflow-y-auto whitespace-pre-wrap">{{ pullLogs[p.id] }}</div>

        <!-- AI Index progress -->
        <div v-if="aiIndex.getJob(p.id).status !== 'idle'" class="mb-3">
          <div v-if="aiIndex.getJob(p.id).status === 'running'" class="flex items-center gap-2 mb-1">
            <div class="flex-1 h-1 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div class="h-full rounded-full bg-purple-500 transition-all duration-500" :style="{ width: (aiIndex.getJob(p.id).percent || 0) + '%' }" />
            </div>
            <span class="text-[10px] text-hint">{{ aiIndex.getJob(p.id).percent || 0 }}%</span>
          </div>
          <div v-if="aiIndex.getJob(p.id).status === 'done'" class="text-[10px] text-emerald-600 whitespace-pre-wrap">{{ aiIndex.getJob(p.id).text }}</div>
          <div v-else-if="aiIndex.getJob(p.id).status === 'error'" class="text-[10px] text-red-500 whitespace-pre-wrap">{{ aiIndex.getJob(p.id).text }}</div>
          <div v-else class="text-[10px] text-hint whitespace-pre-wrap">{{ aiIndex.getJob(p.id).text }}</div>
        </div>

        <div class="flex items-center justify-between">
          <template v-if="cloningMap[p.id]">
            <span class="inline-flex items-center gap-1 text-[11px] text-blue-600"><Loader2 class="h-3 w-3 animate-spin" /> 克隆中...</span>
          </template>
          <template v-else-if="aiIndex.isIndexing(p.id)">
            <span class="inline-flex items-center gap-1 text-[11px] text-purple-600"><Sparkles class="h-3 w-3 animate-pulse" /> AI 索引中...</span>
          </template>
          <template v-else-if="aiIndex.getJob(p.id).success">
            <span class="inline-flex items-center gap-1 text-[11px] text-emerald-600"><Brain class="h-3 w-3" /> AI 索引完成</span>
          </template>
          <template v-else-if="aiIndex.getJob(p.id).status === 'error'">
            <span class="inline-flex items-center gap-1 text-[11px] text-red-500"><AlertCircle class="h-3 w-3" /> 索引失败</span>
          </template>
          <span v-else></span>
          <span v-if="p.status === 'error'" class="inline-flex items-center gap-2">
            <button class="inline-flex items-center gap-1 text-[11px] text-primary-600 hover:text-primary-700 font-medium" @click="(e: Event) => reClone(p, e)"><RotateCcw class="h-3 w-3" /> 重新拉取</button>
            <button class="inline-flex items-center gap-1 text-[11px] text-hint hover:text-body" @click="(e: Event) => openEditModal(p, e)"><Pencil class="h-3 w-3" /> 编辑</button>
            <button class="inline-flex items-center gap-1 text-[11px] text-purple-600 hover:text-purple-700 font-medium" :disabled="aiIndex.isIndexing(p.id)" @click="(e: Event) => startAiIndex(p, e)"><Brain class="h-3 w-3" /> AI 索引</button>
          </span>
          <span v-else-if="p.status === 'ready'" class="inline-flex items-center gap-2">
            <button v-if="p.git_url" class="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-700 font-medium" :disabled="pullingMap[p.id]" @click="(e: Event) => pullProject(p, e)"><Download class="h-3 w-3" /> 拉取更新</button>
            <button class="inline-flex items-center gap-1 text-[11px] text-orange-600 hover:text-orange-700 font-medium" :disabled="aiIndex.isIndexing(p.id)" @click="(e: Event) => startDeepIndex(p, e)"><Microscope class="h-3 w-3" /> 深度分析</button>
            <button class="inline-flex items-center gap-1 text-[11px] text-purple-600 hover:text-purple-700 font-medium" :disabled="aiIndex.isIndexing(p.id)" @click="(e: Event) => startAiIndex(p, e)"><Brain class="h-3 w-3" /> AI 索引</button>
            <button v-if="p.has_ai_docs || aiIndex.getJob(p.id).success" class="inline-flex items-center gap-1 text-[11px] text-emerald-600 hover:text-emerald-700 font-medium" @click="(e: Event) => openPreview(p, e)"><Eye class="h-3 w-3" /> 查看索引</button>
          </span>
          <span v-else></span>
          <button class="opacity-0 group-hover:opacity-100 rounded-md p-1.5 text-hint hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all" @click="(e: Event) => deleteProject(p, e)"><Trash2 class="h-3.5 w-3.5" /></button>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showCreateModal = false" />
          <div class="relative w-full max-w-md rounded-2xl bg-card border border-divider shadow-2xl p-6">
            <h2 class="text-base font-semibold text-title mb-4">添加项目</h2>
            <div class="space-y-3">
              <div>
                <label class="text-[11px] font-medium text-hint mb-1 block">Git 仓库地址</label>
                <input v-model="cloneUrl" placeholder="https://github.com/user/repo.git" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label class="text-[11px] font-medium text-hint mb-1 block">项目名称 (为空则从 URL 提取)</label>
                <input v-model="cloneName" placeholder="my-project" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label class="text-[11px] font-medium text-hint mb-1 block">分支</label>
                <input v-model="cloneBranch" placeholder="main" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50" />
              </div>
              <label class="flex items-center gap-2 cursor-pointer select-none">
                <input v-model="cloneIsPrivate" type="checkbox" class="rounded" />
                <span class="text-[11px] text-hint">私有仓库 ({{ cloneUsername ? '已加载全局凭证 ' + cloneUsername : '需要认证' }})</span>
              </label>
              <template v-if="cloneIsPrivate">
                <input v-model="cloneUsername" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none focus:border-primary-500/50" :placeholder="cloneUsername ? '' : '用户名 / 组织名'" />
                <input v-model="cloneToken" type="password" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none focus:border-primary-500/50" placeholder="Personal Access Token（空白则使用全局凭证）" />
              </template>
            </div>
            <div class="flex items-center justify-end gap-2 mt-4">
              <button class="rounded-lg px-4 py-2 text-sm text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" @click="showCreateModal = false">取消</button>
              <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors" @click="createProject" :disabled="!cloneUrl.trim() && !cloneName.trim()">创建并克隆</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Edit Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showEditModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showEditModal = false" />
          <div class="relative w-full max-w-md rounded-2xl bg-card border border-divider shadow-2xl p-6">
            <h2 class="text-base font-semibold text-title mb-4">编辑项目</h2>
            <div class="space-y-3">
              <div>
                <label class="text-[11px] font-medium text-hint mb-1 block">项目名称</label>
                <input v-model="editName" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label class="text-[11px] font-medium text-hint mb-1 block">Git 仓库地址</label>
                <input v-model="editUrl" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50" />
              </div>
              <div>
                <label class="text-[11px] font-medium text-hint mb-1 block">分支</label>
                <input v-model="editBranch" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50" />
              </div>
            </div>
            <div class="flex items-center justify-end gap-2 mt-4">
              <button class="rounded-lg px-4 py-2 text-sm text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" @click="showEditModal = false">取消</button>
              <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors" @click="saveEdit">保存</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Re-clone Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showRecloneModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showRecloneModal = false" />
          <div class="relative w-full max-w-md rounded-2xl bg-card border border-divider shadow-2xl p-6">
            <h2 class="text-base font-semibold text-title mb-3">重新拉取</h2>
            <p class="text-xs text-hint mb-4 font-mono truncate">{{ recloneProject?.git_url }}</p>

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
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Git Credentials Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCredsModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showCredsModal = false" />
          <div class="relative w-full max-w-md rounded-2xl bg-card border border-divider shadow-2xl p-6">
            <h2 class="text-base font-semibold text-title mb-3 flex items-center gap-2">
              <Key class="h-4 w-4" /> 全局 Git 凭证
            </h2>
            <p class="text-xs text-hint mb-4">设置后，所有项目的拉取操作都会自动使用此凭证，无需每次输入。</p>
            <div class="space-y-3">
              <input v-model="credsUsername" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none" placeholder="用户名（如 oauth2）" />
              <input v-model="credsToken" type="password" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm outline-none" placeholder="Personal Access Token" />
              <p class="text-[10px] text-hint/60">凭证将加密存储在本地，不会上传</p>
            </div>
            <div class="flex items-center justify-between mt-4">
              <button v-if="credsHasSaved" class="text-xs text-red-500 hover:text-red-600" @click="clearCredentials">清除凭证</button>
              <span v-else></span>
              <div class="flex items-center gap-2">
                <button class="rounded-lg px-4 py-2 text-sm text-hint hover:text-body" @click="showCredsModal = false">取消</button>
                <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50" :disabled="credsSaving" @click="saveCredentials">
                  {{ credsSaving ? '保存中...' : '保存' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>

    <!-- Preview AI Index Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showPreviewModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" @click="showPreviewModal = false" />
          <div class="relative w-full max-w-3xl h-[80vh] rounded-2xl bg-card border border-divider shadow-2xl flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-divider">
              <h2 class="text-base font-semibold text-title flex items-center gap-2">
                <Brain class="h-4 w-4 text-purple-500" />
                AI 索引预览 — {{ previewProject?.name }}
              </h2>
              <button class="p-1 text-hint hover:text-body rounded" @click="showPreviewModal = false">
                <Trash2 class="h-4 w-4" />
              </button>
            </div>

            <!-- Tabs -->
            <div class="flex border-b border-divider px-6">
              <button
                class="px-4 py-2 text-sm font-medium border-b-2 transition-colors"
                :class="previewTab === 'map' ? 'border-purple-500 text-purple-600' : 'border-transparent text-hint hover:text-body'"
                @click="previewTab = 'map'"
                :disabled="!previewContent?.has_map"
              >
                📍 导航地图 (REPO_MAP)
              </button>
              <button
                class="px-4 py-2 text-sm font-medium border-b-2 transition-colors"
                :class="previewTab === 'explain' ? 'border-purple-500 text-purple-600' : 'border-transparent text-hint hover:text-body'"
                @click="previewTab = 'explain'"
                :disabled="!previewContent?.has_explain"
              >
                📄 项目说明 (EXPLAIN)
              </button>
            </div>

            <!-- Content -->
            <div class="flex-1 overflow-y-auto p-6">
              <div v-if="previewLoading" class="flex items-center justify-center h-full">
                <Loader2 class="h-5 w-5 animate-spin text-purple-500" />
              </div>
              <div v-else-if="!previewContent || (!previewContent.has_map && !previewContent.has_explain)" class="flex flex-col items-center justify-center h-full text-hint">
                <AlertCircle class="h-6 w-6 mb-2" />
                <p class="text-sm">尚未生成 AI 索引文档</p>
                <p class="text-xs mt-1">点击 "AI 索引" 按钮生成项目文档</p>
              </div>
              <div v-else-if="previewTab === 'map' && previewContent.repo_map" class="text-body">
                <div class="whitespace-pre-wrap font-mono text-xs leading-relaxed">{{ previewContent.repo_map }}</div>
              </div>
              <div v-else-if="previewTab === 'explain' && previewContent.explain" class="text-body">
                <div class="whitespace-pre-wrap font-mono text-xs leading-relaxed">{{ previewContent.explain }}</div>
              </div>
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
