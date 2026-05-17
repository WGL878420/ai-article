<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { ArrowLeft, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { CollabVersion, CollabDocument, CollabUser } from '../types'

const route = useRoute()
const router = useRouter()
const docId = computed(() => Number(route.params.id))

const doc = ref<CollabDocument | null>(null)
const versions = ref<CollabVersion[]>([])
const loading = ref(true)

const leftVersion = ref<CollabVersion | null>(null)
const rightVersion = ref<CollabVersion | null>(null)

// Diff result: array of { type: 'add'|'remove'|'same', value: string }
const diffLines = ref<Array<{ type: 'add' | 'remove' | 'same'; value: string }>>([])

onMounted(async () => {
  try {
    const [docRes, versionsRes] = await Promise.all([
      axios.get(`/api/collaboration/documents/${docId.value}`),
      axios.get(`/api/collaboration/documents/${docId.value}/versions`),
    ])
    doc.value = docRes.data.data
    versions.value = versionsRes.data.data || []

    if (versions.value.length >= 2) {
      leftVersion.value = versions.value[1] // older
      rightVersion.value = versions.value[0] // newer
    } else if (versions.value.length === 1) {
      leftVersion.value = null // "empty"
      rightVersion.value = versions.value[0]
    }
    computeDiff()
  } catch { /* offline */ }
  loading.value = false
})

function getVersionText(v: CollabVersion | null): string {
  if (!v?.snapshot) return '(空文档)'
  const snap = v.snapshot as any
  if (snap.html_blocks?.raw) {
    return snap.html_blocks.raw
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim()
  }
  if (snap.title) return `文档标题: ${snap.title}`
  return '(空文档)'
}

function hasContent(v: CollabVersion | null): boolean {
  if (!v?.snapshot) return false
  const snap = v.snapshot as any
  return !!(snap.html_blocks?.raw || snap.title)
}

function computeDiff() {
  const leftText = getVersionText(leftVersion.value)
  const rightText = getVersionText(rightVersion.value)

  const leftLines = leftText.split(/[。！？\n.!?]+/).filter(l => l.trim())
  const rightLines = rightText.split(/[。！？\n.!?]+/).filter(l => l.trim())
  const result: Array<{ type: 'add' | 'remove' | 'same'; value: string }> = []

  // Very simple diff: just show both versions side by side
  // A proper diff would use a library but for MVP this is sufficient
  const maxLen = Math.max(leftLines.length, rightLines.length)
  for (let i = 0; i < maxLen; i++) {
    if (i < leftLines.length && i < rightLines.length) {
      if (leftLines[i] === rightLines[i]) {
        result.push({ type: 'same', value: leftLines[i] })
      } else {
        result.push({ type: 'remove', value: leftLines[i] })
        result.push({ type: 'add', value: rightLines[i] })
      }
    } else if (i < leftLines.length) {
      result.push({ type: 'remove', value: leftLines[i] })
    } else if (i < rightLines.length) {
      result.push({ type: 'add', value: rightLines[i] })
    }
  }

  diffLines.value = result
}

function selectVersion(v: CollabVersion, side: 'left' | 'right') {
  if (side === 'left') leftVersion.value = v
  else rightVersion.value = v
  computeDiff()
}

async function restoreVersion(v: CollabVersion) {
  if (!confirm(`确定恢复到版本 v${v.version} 吗？当前内容将被覆盖。`)) return
  try {
    await axios.put(`/api/collaboration/documents/${docId.value}/versions/${v.id}/restore`, {
      user_id: (JSON.parse(localStorage.getItem('collab_user') || '{}')).id,
    })
    router.push(`/collaboration/${docId.value}`)
  } catch { /* offline */ }
}

function formatDate(d: string): string {
  try { return new Date(d).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return d }
}
</script>

<template>
  <div class="h-[calc(100vh-6rem)] flex flex-col">
    <!-- Top Bar -->
    <div class="flex items-center justify-between mb-4 flex-shrink-0">
      <div class="flex items-center gap-3">
        <button
          class="rounded-lg p-2 text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          @click="router.push(`/collaboration/${docId}`)"
        >
          <ArrowLeft class="h-4 w-4" />
        </button>
        <h1 class="text-lg font-semibold text-title">{{ doc?.title || '版本对比' }}</h1>
      </div>
    </div>

    <div v-if="loading" class="flex-1 flex items-center justify-center">
      <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
    </div>

    <template v-else>
      <!-- Version selectors -->
      <div class="flex items-center gap-4 mb-4 flex-shrink-0">
        <div class="flex-1">
          <label class="text-[10px] text-hint font-medium mb-1 block">旧版本</label>
          <select
            class="w-full rounded-lg border border-divider bg-card px-3 py-2 text-xs text-body outline-none focus:border-primary-500/50"
            @change="(e: Event) => {
              const v = versions.find(v => v.id === Number((e.target as HTMLSelectElement).value))
              if (v) selectVersion(v, 'left')
            }"
          >
            <option value="">(空)</option>
            <option v-for="v in versions" :key="v.id" :value="v.id" :selected="leftVersion?.id === v.id">
              v{{ v.version }} - {{ formatDate(v.createdAt) }}
            </option>
          </select>
        </div>
        <ChevronRight class="h-4 w-4 text-hint mt-4" />
        <div class="flex-1">
          <label class="text-[10px] text-hint font-medium mb-1 block">新版本</label>
          <select
            class="w-full rounded-lg border border-divider bg-card px-3 py-2 text-xs text-body outline-none focus:border-primary-500/50"
            @change="(e: Event) => {
              const v = versions.find(v => v.id === Number((e.target as HTMLSelectElement).value))
              if (v) selectVersion(v, 'right')
            }"
          >
            <option v-for="v in versions" :key="v.id" :value="v.id" :selected="rightVersion?.id === v.id">
              v{{ v.version }} - {{ formatDate(v.createdAt) }}
            </option>
          </select>
        </div>
        <button
          v-if="leftVersion"
          class="mt-4 rounded-lg px-3 py-2 text-xs font-medium bg-primary-600 text-white hover:bg-primary-700 transition-colors flex items-center gap-1"
          @click="restoreVersion(leftVersion)"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          恢复此版本
        </button>
      </div>

      <!-- Diff View -->
      <div class="flex-1 rounded-xl border border-divider bg-card overflow-hidden flex flex-col min-h-0">
        <!-- Diff header -->
        <div class="flex border-b border-divider text-[10px] font-medium text-hint">
          <div class="flex-1 px-4 py-2 border-r border-divider bg-red-50/50 dark:bg-red-900/5">
            v{{ leftVersion?.version || '-' }} {{ leftVersion?.creator?.nickname || '' }}
            <span v-if="leftVersion" class="ml-1">{{ formatDate(leftVersion.createdAt) }}</span>
          </div>
          <div class="flex-1 px-4 py-2 bg-emerald-50/50 dark:bg-emerald-900/5">
            v{{ rightVersion?.version || '-' }} {{ rightVersion?.creator?.nickname || '' }}
            <span v-if="rightVersion" class="ml-1">{{ formatDate(rightVersion.createdAt) }}</span>
          </div>
        </div>

        <!-- Diff content -->
        <div class="flex-1 overflow-auto font-mono text-xs">
          <!-- Warning for old versions without content -->
          <div
            v-if="versions.length > 0 && (!hasContent(leftVersion) || !hasContent(rightVersion))"
            class="p-3 mx-4 mt-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-[11px] text-amber-700 dark:text-amber-400"
          >
            旧版本（当前修复前保存的）不含文档内容，请保存新版本后查看差异。
          </div>
          <div v-if="diffLines.length === 0 && leftVersion && rightVersion" class="p-4 text-hint text-center">
            两个版本无差异或内容为空
          </div>
          <div v-else-if="diffLines.length === 0" class="p-4 text-hint text-center">
            选择两个版本查看差异
          </div>
          <div v-else class="divide-y divide-divider/50">
            <div
              v-for="(line, i) in diffLines"
              :key="i"
              class="flex min-h-[24px]"
            >
              <div
                class="flex-1 px-4 py-0.5 whitespace-pre-wrap break-all"
                :class="{
                  'bg-red-100/70 dark:bg-red-900/20 text-red-800 dark:text-red-300': line.type === 'remove',
                  'bg-emerald-100/70 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-300': line.type === 'add',
                  'text-body/70': line.type === 'same',
                }"
              >
                <span class="inline-block w-5 text-hint select-none text-[10px] mr-2">
                  {{ line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ' }}
                </span>
                {{ line.value || ' ' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
