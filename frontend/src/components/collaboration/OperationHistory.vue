<script setup lang="ts">
import { Clock, Edit3, MessageSquare, Save, RotateCcw, CheckCircle2, FilePlus, Code2 } from 'lucide-vue-next'
import type { CollabOperation } from '../../types'

defineProps<{
  operations: CollabOperation[]
}>()

function formatDate(d: string): string {
  try {
    const date = new Date(d)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }
  catch { return d }
}

const opIcon: Record<string, any> = {
  edit: Edit3,
  comment_add: MessageSquare,
  comment_reply: MessageSquare,
  comment_resolve: CheckCircle2,
  version_save: Save,
  version_restore: RotateCcw,
  html_block_edit: Code2,
  create: FilePlus,
}

const opColor: Record<string, string> = {
  edit: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20',
  comment_add: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20',
  comment_reply: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20',
  comment_resolve: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20',
  version_save: 'text-violet-500 bg-violet-50 dark:bg-violet-900/20',
  version_restore: 'text-orange-500 bg-orange-50 dark:bg-orange-900/20',
  html_block_edit: 'text-cyan-500 bg-cyan-50 dark:bg-cyan-900/20',
  create: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20',
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div v-if="operations.length === 0" class="flex-1 flex flex-col items-center justify-center text-center">
      <Clock class="h-6 w-6 text-hint/30 mb-2" />
      <p class="text-xs text-hint">暂无操作记录</p>
    </div>

    <div v-else class="space-y-1">
      <div
        v-for="op in operations"
        :key="op.id"
        class="flex items-start gap-2.5 py-2"
      >
        <div
          class="flex-shrink-0 rounded-lg p-1.5"
          :class="opColor[op.op_type] || 'text-gray-500 bg-gray-50'"
        >
          <component :is="opIcon[op.op_type] || Clock" class="h-3.5 w-3.5" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-1.5">
            <span
              class="inline-block h-4 w-4 rounded-full flex-shrink-0"
              :style="{ backgroundColor: op.user?.avatar_color || '#999' }"
            />
            <span class="text-xs text-body leading-relaxed">{{ op.summary }}</span>
          </div>
          <p class="text-[10px] text-hint mt-0.5">{{ formatDate(op.createdAt) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
