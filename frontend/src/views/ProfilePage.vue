<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import axios from 'axios'
import {
  ArrowLeft, Settings, Key, FileText, Rocket, Cpu, Image,
  Link, Palette, Tags, Music, Pen, Puzzle, Code2, GitBranch, Flame, Shield,
} from 'lucide-vue-next'

const router = useRouter()
const auth = useAuthStore()

interface Stats {
  article_count: number
  draft_count: number
  publish_count: number
  model_count: number
  image_count: number
  platform_account_count: number
  style_count: number
  article_type_count: number
  lyric_count: number
  music_count: number
  skill_count: number
  injection_count: number
  pipeline_count: number
  wechat_count: number
  hot_count: number
  token_total: number
  recent_articles: Array<{ id: number; title: string; status: string; created_at: string }>
}

const stats = ref<Stats | null>(null)
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await axios.get('/api/auth/stats')
    if (res.data.code === 200) {
      stats.value = res.data.data
    }
  } catch {}
  loading.value = false
})

function avatarDisplay() {
  const u = auth.user
  if (u?.avatar_url) return u.avatar_url
  return ''
}

function avatarStyle() {
  return { backgroundColor: auth.user?.avatar_color || '#4F46E5' }
}

function avatarInitial() {
  return (auth.user?.nickname || auth.user?.username || '?')[0].toUpperCase()
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const statItems = [
  { key: 'article_count', label: '文章', icon: FileText },
  { key: 'draft_count', label: '草稿', icon: Pen },
  { key: 'publish_count', label: '发布', icon: Rocket },
  { key: 'model_count', label: '模型', icon: Cpu },
  { key: 'image_count', label: '图片', icon: Image },
  { key: 'platform_account_count', label: '平台', icon: Link },
  { key: 'style_count', label: '风格', icon: Palette },
  { key: 'article_type_count', label: '类型', icon: Tags },
  { key: 'lyric_count', label: '歌词', icon: Pen },
  { key: 'music_count', label: '音乐', icon: Music },
  { key: 'skill_count', label: '技能', icon: Puzzle },
  { key: 'injection_count', label: '注入', icon: Code2 },
  { key: 'pipeline_count', label: '流水线', icon: GitBranch },
  { key: 'wechat_count', label: '微信', icon: Link },
  { key: 'hot_count', label: '热点', icon: Flame },
  { key: 'token_total', label: 'Token', icon: Shield },
]
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- Header -->
    <div class="flex items-center gap-3 mb-6">
      <button class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-hint" @click="router.back()">
        <ArrowLeft class="h-5 w-5" />
      </button>
      <h1 class="text-xl font-bold text-title">个人主页</h1>
      <router-link
        to="/profile/edit"
        class="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-divider text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      >
        <Settings class="h-3.5 w-3.5" />
        编辑资料
      </router-link>
    </div>

    <!-- User card -->
    <div class="rounded-xl border border-divider bg-card p-6 mb-6">
      <div class="flex items-start gap-4">
        <div
          v-if="auth.user?.avatar_url"
          class="h-16 w-16 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-gray-100 dark:ring-gray-700"
        >
          <img :src="auth.user.avatar_url" class="h-full w-full object-cover" alt="avatar" />
        </div>
        <div
          v-else
          class="h-16 w-16 rounded-full flex items-center justify-center text-xl font-bold text-white flex-shrink-0 ring-2 ring-gray-100 dark:ring-gray-700"
          :style="avatarStyle()"
        >
          {{ avatarInitial() }}
        </div>
        <div class="flex-1 min-w-0">
          <h2 class="text-lg font-bold text-title">@{{ auth.user?.username }}</h2>
          <p class="text-sm text-body">{{ auth.user?.email }}</p>
          <p class="text-xs text-hint mt-1">
            {{ auth.user?.created_at ? `注册于 ${formatDate(auth.user.created_at)}` : '' }}
          </p>
          <p v-if="auth.user?.bio" class="text-sm text-body mt-2 leading-relaxed">{{ auth.user.bio }}</p>
        </div>
      </div>
    </div>

    <!-- Stats grid -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>

    <template v-else-if="stats">
      <div class="mb-6">
        <h3 class="text-sm font-semibold text-title mb-3">数据概览</h3>
        <div class="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
          <div
            v-for="item in statItems"
            :key="item.key"
            class="rounded-lg border border-divider bg-card p-3 text-center hover:border-primary-200 dark:hover:border-primary-800 transition-colors"
          >
            <component :is="item.icon" class="h-4 w-4 text-hint mx-auto mb-1.5" />
            <div class="text-lg font-bold text-title">{{ (stats as any)[item.key] || 0 }}</div>
            <div class="text-[10px] text-hint">{{ item.label }}</div>
          </div>
        </div>
      </div>

      <!-- Recent articles -->
      <div class="mb-6">
        <h3 class="text-sm font-semibold text-title mb-3">最近文章</h3>
        <div v-if="stats.recent_articles.length === 0" class="text-sm text-hint py-4 text-center">
          还没有文章，开始写作吧
        </div>
        <div v-else class="space-y-2">
          <router-link
            v-for="article in stats.recent_articles"
            :key="article.id"
            :to="`/articles/${article.id}`"
            class="block rounded-lg border border-divider bg-card p-3 hover:border-primary-200 dark:hover:border-primary-800 transition-colors"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm text-body truncate">{{ article.title || '无标题' }}</span>
              <span
                class="text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0"
                :class="article.status === 'published' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'"
              >
                {{ article.status === 'published' ? '已发布' : article.status === 'draft' ? '草稿' : article.status }}
              </span>
            </div>
            <p class="text-[10px] text-hint mt-1">{{ formatDate(article.created_at) }}</p>
          </router-link>
        </div>
      </div>
    </template>

    <!-- Security -->
    <div class="rounded-xl border border-divider bg-card p-6">
      <h3 class="text-sm font-semibold text-title mb-4">账号安全</h3>
      <button
        class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors w-full text-left"
        @click="router.push('/profile/edit')"
      >
        <Key class="h-4 w-4 text-hint" />
        <span>修改密码</span>
      </button>
    </div>
  </div>
</template>
