<template>
  <div class="rounded-xl border border-border bg-surface p-4 space-y-3">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium text-body">{{ platform.name }}</span>
        <span v-if="platform.publish_method === 'browser-extension'" class="rounded bg-amber-100 dark:bg-amber-900 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
          需扩展
        </span>
        <span v-else-if="platform.publish_method === 'server-api'" class="rounded bg-green-100 dark:bg-green-900 px-1.5 py-0.5 text-[10px] font-medium text-green-700 dark:text-green-300">
          API
        </span>
      </div>
      <span v-if="pubResult" class="text-xs" :class="pubResult.success ? 'text-green-600' : 'text-red-500'">
        {{ pubResult.success ? '已发布' : '失败' }}
      </span>
      <span v-else-if="publishing" class="flex items-center gap-1 text-xs text-hint">
        <Loader2 class="h-3 w-3 animate-spin" /> 发布中...
      </span>
    </div>

    <!-- Account selector -->
    <div v-if="accounts.length > 0">
      <label class="text-xs text-hint mb-1 block">发布账号</label>
      <select
        v-model="selectedAccountId"
        class="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-body"
        :disabled="publishing"
      >
        <option :value="0" disabled>选择账号...</option>
        <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
          {{ acc.label }}
        </option>
      </select>
    </div>
    <div v-else class="text-xs text-hint">
      暂无可用账号 —
      <router-link :to="`/platforms/${platform.id}/accounts`" class="text-primary hover:underline">
        添加账号
      </router-link>
    </div>

    <!-- Publish button -->
    <button
      class="w-full rounded-lg py-2 text-sm font-medium transition-colors"
      :class="publishing
        ? 'bg-muted text-hint cursor-not-allowed'
        : selectedAccountId
          ? 'bg-primary text-white hover:bg-primary/90'
          : 'bg-muted text-hint cursor-not-allowed'"
      :disabled="!selectedAccountId || publishing"
      @click="$emit('publish', { platformType: platform.type, accountId: selectedAccountId })"
    >
      {{ publishing ? '发布中...' : pubResult?.success ? '重新发布' : `发布到${platform.name}` }}
    </button>

    <!-- Result -->
    <div v-if="pubResult && !pubResult.success" class="rounded bg-red-50 dark:bg-red-950 px-3 py-2 text-xs text-red-600 dark:text-red-400">
      {{ pubResult.error || '发布失败' }}
    </div>
    <div v-if="pubResult?.postUrl" class="rounded bg-green-50 dark:bg-green-950 px-3 py-2 text-xs">
      <a :href="pubResult.postUrl" target="_blank" class="text-primary hover:underline break-all">
        查看文章 →
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import type { PlatformInfo, PlatformAccount, PublishResult } from '@/types'

defineProps<{
  platform: PlatformInfo
  accounts: PlatformAccount[]
  publishing: boolean
  pubResult: PublishResult | null
}>()

defineEmits<{
  publish: [{ platformType: string; accountId: number }]
}>()

const selectedAccountId = ref<number>(0)
</script>
