<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '../../stores/app'
import { useAiIndexStore } from '../../stores/aiIndex'
import ThemePicker from './ThemePicker.vue'

const route = useRoute()
const app = useAppStore()
const aiIndex = useAiIndexStore()

const activeJob = computed(() => aiIndex.anyJobRunning())

const navLinks = [
  { path: '/crawl', label: '🔥 热点采集', title: '热点采集与仿写' },
  { path: '/write', label: '✍️ 写作', title: '写作向导' },
  { path: '/articles', label: '📄 文章', title: '文章管理' },
  { path: '/models', label: '🤖 模型', title: '模型管理' },
  { path: '/platforms', label: '🔌 平台', title: '平台管理' },
  { path: '/stats', label: '📊 统计', title: '统计看板' },
]
</script>

<template>
  <header class="sticky top-0 z-50 h-16 border-b border-divider bg-card/95 backdrop-blur-sm">
    <div class="mx-auto flex h-full max-w-content items-center justify-between px-8">
      <!-- Logo -->
      <router-link to="/" class="flex items-center gap-2 no-underline">
        <span class="text-xl font-bold text-primary-600">AiArticle</span>
      </router-link>

      <!-- Navigation -->
      <nav class="flex items-center gap-1">
        <router-link
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          class="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-100"
          :class="route.path.startsWith(link.path) ? 'text-primary-600 bg-primary-50' : 'text-hint'"
        >
          {{ link.label }}
        </router-link>
      </nav>

      <!-- Right side -->
      <div class="flex items-center gap-3">
        <!-- AI Indexing progress (global) -->
        <div
          v-if="activeJob"
          class="flex items-center gap-2 rounded-full bg-purple-50 dark:bg-purple-900/30 px-3 py-1 text-xs font-medium"
        >
          <span class="relative flex h-2 w-2">
            <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-400 opacity-75" />
            <span class="relative inline-flex h-2 w-2 rounded-full bg-purple-500" />
          </span>
          <span class="text-purple-700 dark:text-purple-300">
            AI 索引 {{ activeJob.job.percent }}%
          </span>
          <!-- Progress bar -->
          <div class="h-1 w-12 rounded-full bg-purple-200 dark:bg-purple-800 overflow-hidden">
            <div
              class="h-full rounded-full bg-purple-500 transition-all duration-700"
              :style="{ width: activeJob.job.percent + '%' }"
            />
          </div>
        </div>
        <div
          v-else-if="aiIndex.hasActiveJobs()"
          class="flex items-center gap-1 rounded-full bg-purple-50 dark:bg-purple-900/30 px-3 py-1 text-xs font-medium text-purple-600 dark:text-purple-400"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
          AI 索引中
        </div>

        <!-- Theme picker -->
        <ThemePicker />
      </div>
    </div>
  </header>
</template>
