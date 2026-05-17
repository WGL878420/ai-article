<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import { ArrowLeft, GitFork, MessageCircle, User } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const tree = ref<any>(null)
const loading = ref(true)

onMounted(async () => {
  const id = Number(route.params.id)
  try {
    const res = await axios.get(`/api/discussion/${id}/tree`)
    if (res.data.code === 200) {
      tree.value = res.data.data
    }
  } catch {}
  loading.value = false
})

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins} 分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} 小时前`
  return `${Math.floor(hours / 24)} 天前`
}

function getStatusLabel(s: string) {
  const map: Record<string, string> = { completed: '已完成', running: '进行中', stopped: '已停止' }
  return map[s] || s
}

function getStatusColor(s: string) {
  const map: Record<string, string> = {
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    running: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    stopped: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  }
  return map[s] || ''
}

const messagesByRound = (messages: any[]) => {
  const map = new Map<number, any[]>()
  for (const m of messages || []) {
    const list = map.get(m.round) || []
    list.push(m)
    map.set(m.round, list)
  }
  return map
}
</script>

<template>
  <div class="max-w-3xl mx-auto">
    <div class="flex items-center gap-3 mb-6">
      <button class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-hint" @click="router.back()">
        <ArrowLeft class="h-5 w-5" />
      </button>
      <h1 class="text-xl font-bold text-title flex items-center gap-2">
        <GitFork class="h-5 w-5" />
        讨论时间线
      </h1>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>

    <template v-else-if="tree">
      <!-- Recursive tree node -->
      <TreeNode
        :node="tree"
        :depth="0"
        :getStatusLabel="getStatusLabel"
        :getStatusColor="getStatusColor"
        :timeAgo="timeAgo"
        :messagesByRound="messagesByRound"
        @navigate="(id: number) => router.push(`/discussion/${id}`)"
      />
    </template>
  </div>
</template>

<script lang="ts">
import { defineComponent, h, ref } from 'vue'

const TreeNode = defineComponent({
  name: 'TreeNode',
  props: {
    node: Object,
    depth: Number,
    getStatusLabel: Function,
    getStatusColor: Function,
    timeAgo: Function,
    messagesByRound: Function,
  },
  emits: ['navigate'],
  setup(props, { emit }) {
    const collapsed = ref(props.depth > 0)
    return { collapsed }
  },
  render() {
    const n = this.node as any
    if (!n) return null

    const indent = this.depth * 24

    return h('div', { class: 'relative' }, [
      // Connection line
      this.depth > 0 ? h('div', {
        class: 'absolute left-0 top-0 w-6 h-full',
        style: { marginLeft: (indent - 24) + 'px' },
      }, [
        h('div', { class: 'absolute left-3 top-0 w-px h-6 bg-divider' }),
        h('div', { class: 'absolute left-3 top-6 w-4 h-px bg-divider' }),
      ]) : null,

      h('div', {
        class: 'rounded-xl border bg-card p-4 mb-3 cursor-pointer hover:border-primary-300 transition-colors',
        style: { marginLeft: indent + 'px' },
        onClick: () => this.$emit('navigate', n.id),
      }, [
        // Header row
        h('div', { class: 'flex items-center gap-2 mb-2' }, [
          h(GitFork, { class: 'h-4 w-4 text-hint' }),
          h('span', { class: 'text-sm font-semibold text-title flex-1 truncate' }, n.title),
          h('span', {
            class: `text-[10px] px-1.5 py-0.5 rounded-full font-medium ${(this.getStatusLabel as any)(n.status)}`,
          }, (this.getStatusLabel as any)(n.status)),
        ]),

        // Fork label
        n.forkLabel ? h('div', { class: 'text-xs text-primary-600 bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded mb-2' }, [
          '🔀 ', n.forkLabel,
        ]) : null,

        // Stats
        h('div', { class: 'text-[10px] text-hint' }, [
          `${(n.messages || []).length} 条消息 · ${n.totalRounds} 轮`,
        ]),

        // Message preview (last 3)
        (n.messages || []).slice(-3).map((m: any) =>
          h('div', { class: 'mt-2 text-xs text-hint/80 truncate' }, [
            m.is_user_message
              ? h('span', { class: 'text-primary-500' }, '👤 ')
              : h('span', { class: 'font-medium' }, `[${m.role_label}] `),
            m.content.slice(0, 80) + (m.content.length > 80 ? '...' : ''),
          ])
        ),

        // Forks (recursive)
        ...(n.forks || []).map((fork: any) =>
          h(TreeNode, {
            node: fork,
            depth: this.depth + 1,
            getStatusLabel: this.getStatusLabel,
            getStatusColor: this.getStatusColor,
            timeAgo: this.timeAgo,
            messagesByRound: this.messagesByRound,
            onNavigate: (id: number) => this.$emit('navigate', id),
          })
        ),
      ]),
    ])
  },
})
</script>
