<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { MessageCircle, Plus, GitFork, Clock, Users } from 'lucide-vue-next'

const router = useRouter()
const discussions = ref<any[]>([])
const loading = ref(true)
const filter = ref<string | null>(null)

async function loadDiscussions() {
  loading.value = true
  try {
    const params: any = {}
    if (filter.value) params.status = filter.value
    const res = await axios.get('/api/discussion', { params })
    if (res.data.code === 200) {
      discussions.value = res.data.data
    }
  } catch {}
  loading.value = false
}

onMounted(loadDiscussions)

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins} 分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} 小时前`
  return `${Math.floor(hours / 24)} 天前`
}

const filters = [
  { value: null, label: '全部' },
  { value: 'running', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'stopped', label: '已停止' },
]
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-bold text-title flex items-center gap-2">
        <MessageCircle class="h-5 w-5 text-primary-500" />
        AI 讨论
      </h1>
      <button
        class="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors flex items-center gap-1.5"
        @click="router.push('/discussion/new')"
      >
        <Plus class="h-4 w-4" />
        新建讨论
      </button>
    </div>

    <!-- Filters -->
    <div class="flex gap-2 mb-4">
      <button
        v-for="f in filters"
        :key="f.value"
        class="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
        :class="filter === f.value ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400' : 'text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800'"
        @click="filter = f.value; loadDiscussions()"
      >
        {{ f.label }}
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>

    <!-- Empty -->
    <div v-else-if="discussions.length === 0" class="text-center py-16">
      <MessageCircle class="h-12 w-12 text-hint/30 mx-auto mb-3" />
      <p class="text-hint text-sm">还没有讨论</p>
      <button class="mt-3 text-sm text-primary-600 hover:underline" @click="router.push('/discussion/new')">
        创建第一个讨论
      </button>
    </div>

    <!-- List -->
    <div v-else class="space-y-3">
      <div
        v-for="d in discussions"
        :key="d.id"
        class="rounded-xl border border-divider bg-card p-4 hover:border-primary-200 dark:hover:border-primary-800 cursor-pointer transition-colors"
        @click="router.push(`/discussion/${d.id}`)"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <h3 class="text-sm font-semibold text-title truncate">{{ d.title }}</h3>
            <p class="text-xs text-hint mt-1 line-clamp-2">{{ d.topic }}</p>
            <div class="flex items-center gap-3 mt-2 text-[10px] text-hint">
              <span class="flex items-center gap-1"><Users class="h-3 w-3" /> {{ d.participants?.length || 0 }} Agent</span>
              <span class="flex items-center gap-1"><Clock class="h-3 w-3" /> {{ d.total_rounds }}/{{ d.max_rounds }} 轮</span>
              <span>{{ timeAgo(d.createdAt) }}</span>
              <span v-if="d.forks?.length" class="flex items-center gap-1 text-primary-500">
                <GitFork class="h-3 w-3" /> {{ d.forks.length }} 分叉
              </span>
            </div>
          </div>
          <span
            class="text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0"
            :class="d.status === 'running' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : d.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'"
          >
            {{ d.status === 'running' ? '进行中' : d.status === 'completed' ? '已完成' : '已停止' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
