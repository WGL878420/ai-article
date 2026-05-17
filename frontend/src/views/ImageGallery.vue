<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { Image, Trash2, Search, Check } from 'lucide-vue-next'

interface GenImage {
  id: number
  prompt: string
  image_url: string
  provider: string
  model_name: string
  article_id: number | null
  size: string
  createdAt: string
}

const images = ref<GenImage[]>([])
const loading = ref(true)
const searchQuery = ref('')
const selected = ref<Set<number>>(new Set())

const filtered = computed(() => {
  if (!searchQuery.value) return images.value
  return images.value.filter(i => i.prompt.includes(searchQuery.value))
})

onMounted(async () => {
  try {
    const res = await axios.get('/api/gallery?pageSize=200')
    images.value = res.data.data?.list || []
  } catch { /* offline */ }
  loading.value = false
})

async function remove(id: number) {
  try {
    await axios.delete(`/api/gallery/${id}`)
    images.value = images.value.filter(i => i.id !== id)
    selected.value.delete(id)
  } catch { /* offline */ }
}

async function batchDelete() {
  if (!selected.value.size) return
  if (!confirm(`确定删除选中的 ${selected.value.size} 张图片？`)) return
  try {
    await axios.post('/api/gallery/batch-delete', { ids: [...selected.value] })
    images.value = images.value.filter(i => !selected.value.has(i.id))
    selected.value.clear()
  } catch { /* offline */ }
}

function toggleSelect(id: number) {
  if (selected.value.has(id)) selected.value.delete(id)
  else selected.value.add(id)
  // Trigger reactivity
  selected.value = new Set(selected.value)
}

function selectAll() {
  if (selected.value.size === filtered.value.length) {
    selected.value.clear()
  } else {
    selected.value = new Set(filtered.value.map(i => i.id))
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Image class="h-6 w-6 text-primary-500" />
        <h1 class="font-display text-2xl font-bold text-title">图片管理</h1>
        <span class="text-sm text-hint">({{ images.length }} 张)</span>
      </div>
      <div class="flex items-center gap-2">
        <button
          v-if="selected.size"
          class="btn bg-red-500 text-white hover:bg-red-400 px-3 py-1.5"
          @click="batchDelete"
        >
          <Trash2 class="h-4 w-4" />删除选中 ({{ selected.size }})
        </button>
      </div>
    </div>

    <!-- Search -->
    <div class="flex items-center gap-3">
      <div class="relative flex-1 max-w-sm">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" />
        <input v-model="searchQuery" class="input pl-9" placeholder="搜索图片描述..." />
      </div>
      <button class="text-sm text-hint hover:text-body" @click="selectAll">
        {{ selected.size === filtered.length && filtered.length > 0 ? '取消全选' : '全选' }}
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-4 gap-4">
      <div v-for="i in 8" :key="i" class="aspect-square skeleton" />
    </div>

    <!-- Image grid -->
    <div v-else-if="filtered.length" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="img in filtered"
        :key="img.id"
        class="group relative card card-hover border border-divider overflow-hidden"
        :class="{ 'ring-2 ring-primary-500': selected.has(img.id) }"
      >
        <!-- Select overlay -->
        <button
          class="absolute top-2 left-2 z-10 flex h-6 w-6 items-center justify-center rounded-md transition-all"
          :class="selected.has(img.id) ? 'bg-primary-600 text-white' : 'bg-white/80 text-hint opacity-0 group-hover:opacity-100'"
          @click.stop="toggleSelect(img.id)"
        >
          <Check v-if="selected.has(img.id)" class="h-4 w-4" />
        </button>

        <!-- Image -->
        <div class="aspect-square bg-gray-50 overflow-hidden">
          <img
            :src="img.image_url"
            :alt="img.prompt"
            class="h-full w-full object-cover"
            loading="lazy"
            @error="($event.target as HTMLImageElement).style.display = 'none'"
          />
        </div>

        <!-- Bottom bar: size + delete -->
        <div class="flex items-center justify-between px-3 py-2 bg-card">
          <span class="text-xs text-hint truncate mr-2">{{ img.provider }} · {{ img.size }}</span>
          <button
            class="rounded p-1 text-hint hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors flex-shrink-0"
            title="删除"
            @click="remove(img.id)"
          >
            <Trash2 class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="flex flex-col items-center py-20 text-center">
      <Image class="mb-4 h-14 w-14 text-gray-200" />
      <p class="text-hint font-medium mb-1">暂无生成的图片</p>
      <p class="text-sm text-hint">在写作向导中使用「AI 配图」功能生成的图片会出现在这里</p>
    </div>
  </div>
</template>
