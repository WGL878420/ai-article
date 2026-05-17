<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { FolderOpen, Plus, Search, FileText, Clock, BarChart3 } from 'lucide-vue-next'
import type { Article } from '../types'

const router = useRouter()
const articles = ref<Article[]>([])
const loading = ref(true)
const searchQuery = ref('')
const statusFilter = ref('')
const viewMode = ref<'grid' | 'list'>('grid')

// Liquid tab pill
const viewModeTabRef = ref<HTMLElement | null>(null)
const viewTabRefs: Record<string, HTMLElement | null> = {}
const viewPillLeft = ref(0)
const viewPillWidth = ref(0)
function setViewTabRef(mode: string, el: any) { if (el) viewTabRefs[mode] = el }
function updateViewPill() {
  nextTick(() => {
    const container = viewModeTabRef.value
    const activeEl = viewTabRefs[viewMode.value]
    if (container && activeEl) {
      viewPillLeft.value = activeEl.offsetLeft
      viewPillWidth.value = activeEl.offsetWidth
    }
  })
}
watch(viewMode, updateViewPill)

onMounted(async () => {
  updateViewPill()
  try {
    const res = await axios.get('/api/articles', { params: { pageSize: 200 } })
    const data = res.data.data
    articles.value = data.list || data.rows || []
  } catch { /* offline */ }
  loading.value = false
})

const filteredArticles = computed(() => {
  let list = articles.value
  if (searchQuery.value) list = list.filter(a => a.title.includes(searchQuery.value))
  if (statusFilter.value) list = list.filter(a => a.status === statusFilter.value)
  return list
})

const stats = computed(() => ({
  total: filteredArticles.value.length,
  drafts: filteredArticles.value.filter(a => a.status === 'draft').length,
  published: filteredArticles.value.filter(a => a.status === 'published').length,
  totalTokens: filteredArticles.value.reduce((s, a) => s + a.total_tokens, 0),
}))

const statusColors: Record<string, string> = {
  draft: 'bg-amber-50 text-amber-700 border-amber-200',
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
}
const statusLabels: Record<string, string> = {
  draft: '草稿', published: '已发布', failed: '失败',
}
const statusDots: Record<string, string> = {
  draft: 'bg-amber-500', published: 'bg-emerald-500', failed: 'bg-red-500',
}

function formatDate(d: string): string {
  try { return new Date(d).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return d }
}

function getWordCount(a: Article): number {
  return a.content?.replace(/\s/g, '').length || 0
}

async function deleteArticle(a: Article, event: Event) {
  event.stopPropagation()
  if (!confirm(`确定要删除文章「${a.title}」吗？此操作不可撤销。`)) return
  try {
    await axios.delete(`/api/articles/${a.id}`)
    articles.value = articles.value.filter(x => x.id !== a.id)
  } catch (e) {
    alert('删除失败')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <FolderOpen class="h-6 w-6 text-primary-500" />
        <h1 class="text-2xl font-bold text-title">文章管理</h1>
        <span class="rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 text-xs font-medium text-hint">{{ stats.total }} 篇</span>
      </div>
      <div class="flex items-center gap-2">
        <div ref="viewModeTabRef" class="tab-group">
          <div class="tab-pill" :style="{ left: viewPillLeft + 'px', width: viewPillWidth + 'px' }" />
          <button :ref="el => setViewTabRef('grid', el)" class="tab-item" :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">卡片</button>
          <button :ref="el => setViewTabRef('list', el)" class="tab-item" :class="{ active: viewMode === 'list' }" @click="viewMode = 'list'">列表</button>
        </div>
        <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 active:scale-[0.98] transition-all" @click="router.push('/write')">
          <Plus class="inline h-4 w-4 mr-1" />新建文章
        </button>
      </div>
    </div>

    <!-- Stats bar -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card p-4">
        <div class="flex items-center gap-2 mb-1"><FileText class="h-4 w-4 text-hint" /><span class="text-xs text-hint">全部</span></div>
        <p class="font-display text-2xl font-bold text-title">{{ stats.total }}</p>
      </div>
      <div class="card p-4 bg-amber-50/50 dark:bg-amber-900/10 border-0">
        <div class="flex items-center gap-2 mb-1"><span class="h-2 w-2 rounded-full bg-amber-500 inline-block" /><span class="text-xs text-amber-700 dark:text-amber-400">草稿</span></div>
        <p class="font-display text-2xl font-bold text-amber-900 dark:text-amber-200">{{ stats.drafts }}</p>
      </div>
      <div class="card p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border-0">
        <div class="flex items-center gap-2 mb-1"><span class="h-2 w-2 rounded-full bg-emerald-500 inline-block" /><span class="text-xs text-emerald-700 dark:text-emerald-400">已发布</span></div>
        <p class="font-display text-2xl font-bold text-emerald-900 dark:text-emerald-200">{{ stats.published }}</p>
      </div>
      <div class="card p-4">
        <div class="flex items-center gap-2 mb-1"><BarChart3 class="h-4 w-4 text-hint" /><span class="text-xs text-hint">总 Token</span></div>
        <p class="font-display text-2xl font-bold text-title">{{ stats.totalTokens.toLocaleString() }}</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex items-center gap-3">
      <div class="relative flex-1 max-w-sm">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
        <input v-model="searchQuery" type="text" placeholder="搜索文章标题..." class="input pl-9" />
      </div>
      <select v-model="statusFilter" class="input">
        <option value="">全部状态</option>
        <option value="draft">草稿</option>
        <option value="published">已发布</option>
        <option value="failed">失败</option>
      </select>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-3 gap-4">
      <div v-for="i in 6" :key="i" class="h-40 animate-pulse rounded-xl bg-gray-100" />
    </div>

    <!-- Grid view -->
    <div v-else-if="viewMode === 'grid'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="a in filteredArticles"
        :key="a.id"
        class="card card-hover p-5 cursor-pointer"
        @click="router.push(`/articles/${a.id}`)"
      >
        <div class="flex items-start justify-between mb-3">
          <h3 class="font-semibold text-title line-clamp-2 flex-1 pr-2">{{ a.title }}</h3>
          <div class="flex items-center gap-1.5 flex-shrink-0">
            <span class="tag" :class="a.status === 'draft' ? 'tag-amber' : a.status === 'published' ? 'tag-emerald' : a.status === 'failed' ? 'tag-red' : 'tag-neutral'">
              <span class="inline-block h-1.5 w-1.5 rounded-full mr-1" :class="statusDots[a.status] || 'bg-gray-500'" />{{ statusLabels[a.status] || a.status }}
            </span>
            <button
              class="rounded-md px-2 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              @click="deleteArticle(a, $event)"
            >
              删除
            </button>
          </div>
        </div>
        <p class="text-sm text-hint line-clamp-2 mb-4">
          {{ a.summary || a.content?.slice(0, 120)?.replace(/[#*`\[\]()>\!\-\n]/g, '') || '暂无内容预览...' }}
        </p>
        <div class="flex items-center justify-between text-xs text-hint">
          <div class="flex items-center gap-3">
            <span class="inline-flex items-center gap-1"><FileText class="h-3 w-3" />{{ getWordCount(a).toLocaleString() }} 字</span>
            <span v-if="a.read_time" class="inline-flex items-center gap-1"><Clock class="h-3 w-3" />{{ a.read_time }}min</span>
          </div>
          <span>{{ formatDate(a.createdAt) }}</span>
        </div>
      </div>

      <div v-if="!filteredArticles.length" class="col-span-3 flex flex-col items-center py-20 text-center">
        <FolderOpen class="mb-4 h-14 w-14 text-gray-200" />
        <p class="mb-1 text-base font-medium text-hint">还没有文章</p>
        <p class="mb-5 text-sm text-hint">开始创作你的第一篇文章吧</p>
        <button class="rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-500" @click="router.push('/write')">开始写作</button>
      </div>
    </div>

    <!-- List view -->
    <div v-else class="card shadow-sm overflow-hidden">
      <table v-if="filteredArticles.length" class="w-full">
        <thead>
          <tr class="border-b border-divider bg-gray-50/50 text-left text-[11px] font-medium text-hint tracking-wider">
            <th class="px-5 py-3">标题</th>
            <th class="px-5 py-3 w-20">状态</th>
            <th class="px-5 py-3 w-24">字数</th>
            <th class="px-5 py-3 w-20">Token</th>
            <th class="px-5 py-3 w-40">创建时间</th>
            <th class="px-5 py-3 w-12"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in filteredArticles" :key="a.id" class="group border-b border-gray-50 text-sm hover:bg-canvas/50 cursor-pointer transition-colors" @click="router.push(`/articles/${a.id}`)">
            <td class="px-5 py-3.5">
              <p class="font-medium text-title truncate max-w-sm">{{ a.title }}</p>
              <p class="mt-0.5 text-xs text-hint truncate max-w-sm">{{ a.summary || a.content?.slice(0, 80)?.replace(/[#*`>!\n]/g, '') || '' }}</p>
            </td>
            <td class="px-5 py-3.5">
              <span class="tag" :class="a.status === 'draft' ? 'tag-amber' : a.status === 'published' ? 'tag-emerald' : a.status === 'failed' ? 'tag-red' : 'tag-neutral'">
                <span class="h-1.5 w-1.5 rounded-full" :class="statusDots[a.status] || ''" />{{ statusLabels[a.status] || a.status }}
              </span>
            </td>
            <td class="px-5 py-3.5 text-body">{{ getWordCount(a).toLocaleString() }}</td>
            <td class="px-5 py-3.5 text-body">{{ a.total_tokens }}</td>
            <td class="px-5 py-3.5 text-hint text-xs">{{ formatDate(a.createdAt) }}</td>
            <td class="px-2 py-3.5 text-right">
              <button
                class="rounded-md px-2 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                @click="deleteArticle(a, $event)"
              >
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="flex flex-col items-center py-20 text-center">
        <FolderOpen class="mb-4 h-14 w-14 text-gray-200" />
        <p class="mb-1 text-base font-medium text-hint">还没有文章</p>
        <button class="rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-500" @click="router.push('/write')">开始写作</button>
      </div>
    </div>
  </div>
</template>
