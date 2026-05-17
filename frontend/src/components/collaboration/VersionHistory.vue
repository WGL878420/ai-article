<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { History, RotateCcw, GitCompare } from 'lucide-vue-next'
import type { CollabVersion, CollabUser } from '../../types'

const props = defineProps<{
  docId: number
  versions: CollabVersion[]
  user: CollabUser | null
  currentTitle: string
}>()

const emit = defineEmits<{ (e: 'refresh'): void }>()

const router = useRouter()
const restoring = ref<number | null>(null)

async function restoreVersion(version: CollabVersion) {
  if (!confirm(`确定恢复到版本 v${version.version} 吗？当前内容将被覆盖，建议先保存当前版本。`)) return
  restoring.value = version.id
  try {
    await axios.put(`/api/collaboration/documents/${props.docId}/versions/${version.id}/restore`, {
      user_id: props.user?.id,
    })
    // Reload the page to reflect restored content
    window.location.reload()
  } catch {
    alert('恢复失败，请重试')
  }
  restoring.value = null
}

function openDiff() {
  router.push({ name: 'collaboration-diff', params: { id: String(props.docId) } })
}

function formatDate(d: string): string {
  try { return new Date(d).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return d }
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Diff button -->
    <button
      v-if="versions.length >= 2"
      class="mb-3 w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
      @click="openDiff"
    >
      <GitCompare class="h-3.5 w-3.5" />
      查看版本差异对比
    </button>

    <div v-if="versions.length === 0" class="flex-1 flex flex-col items-center justify-center text-center">
      <History class="h-6 w-6 text-hint/30 mb-2" />
      <p class="text-xs text-hint">暂无版本记录</p>
      <p class="text-[10px] text-hint/60 mt-1">点击顶部「保存版本」创建第一个版本</p>
    </div>

    <div v-else class="space-y-2">
      <div
        v-for="v in versions"
        :key="v.id"
        class="flex items-center justify-between rounded-lg border border-divider p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <div class="flex items-center gap-3 min-w-0">
          <div class="flex-shrink-0 rounded-full bg-violet-100 dark:bg-violet-900/30 p-1.5">
            <History class="h-3.5 w-3.5 text-violet-600" />
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-title">v{{ v.version }}</span>
              <span class="text-[10px] text-hint">{{ formatDate(v.createdAt) }}</span>
            </div>
            <div class="flex items-center gap-1.5 mt-0.5">
              <span
                class="inline-block h-4 w-4 rounded-full flex-shrink-0"
                :style="{ backgroundColor: v.creator?.avatar_color || '#999' }"
              />
              <span class="text-[10px] text-hint">{{ v.creator?.nickname || '匿名' }}</span>
            </div>
          </div>
        </div>
        <button
          class="flex-shrink-0 rounded-md px-2 py-1 text-[10px] font-medium text-hint hover:text-title hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-1"
          :disabled="restoring === v.id"
          @click="restoreVersion(v)"
        >
          <RotateCcw class="h-3 w-3" />
          {{ restoring === v.id ? '恢复中...' : '恢复' }}
        </button>
      </div>
    </div>
  </div>
</template>
