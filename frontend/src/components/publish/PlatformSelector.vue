<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <label class="text-sm font-medium text-body">发布平台 <span class="text-hint font-normal">(可多选)</span></label>
      <button v-if="selectedCount > 0" class="text-xs text-primary hover:underline" @click="clearAll">清除</button>
    </div>

    <div v-if="loading" class="flex items-center gap-2 text-sm text-hint">
      <Loader2 class="h-3.5 w-3.5 animate-spin" /> 加载平台列表...
    </div>

    <div v-else class="grid grid-cols-3 gap-2">
      <button
        v-for="platform in platforms"
        :key="platform.id"
        class="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors"
        :class="isSelected(platform.id)
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-surface hover:border-hint text-body'"
        @click="$emit('toggle', platform.id)"
      >
        <span class="truncate">{{ platform.name }}</span>
      </button>
    </div>

    <div v-if="selectedPlatforms.length" class="space-y-1 rounded-lg bg-amber-50 dark:bg-amber-950 p-3">
      <div class="text-xs font-medium text-amber-800 dark:text-amber-200 mb-1">已选平台提醒</div>
      <div v-for="p in selectedPlatforms" :key="p.id" class="text-xs text-amber-700 dark:text-amber-300">
        · {{ p.name }}:
        <template v-if="p.constraints?.cover?.required">
          封面{{ p.constraints.cover.width }}×{{ p.constraints.cover.height }}必需
        </template>
        <template v-if="p.constraints?.title?.maxChars > 0">
          标题≤{{ p.constraints.title.maxChars }}字
        </template>
        <template v-if="p.constraints?.content?.maxChars">
          正文≤{{ p.constraints.content.maxChars }}字
        </template>
        <template v-if="p.constraints?.links && !p.constraints.links.allowExternal">
          禁止外链
        </template>
        <template v-if="p.publish_method === 'browser-extension'">
          需登录浏览器扩展
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import type { PlatformInfo } from '@/types'

const props = defineProps<{
  platforms: PlatformInfo[]
  selectedIds: number[]
  loading: boolean
}>()

const emit = defineEmits<{
  toggle: [platformId: number]
}>()

const selectedCount = computed(() => props.selectedIds.length)

const selectedPlatforms = computed(() =>
  props.platforms.filter(p => props.selectedIds.includes(p.id))
)

function isSelected(id: number) {
  return props.selectedIds.includes(id)
}

function clearAll() {
  props.selectedIds.forEach(id => emit('toggle', id))
}
</script>
