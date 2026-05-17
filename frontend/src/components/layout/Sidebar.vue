<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../../stores/app'
import { useAuthStore } from '../../stores/auth'
import {
  LayoutDashboard, Layout, Flame, PenLine, FileText,
  FolderOpen, Cpu, Link, Tags, Palette, Image,
  Command, BarChart3, Search,
  Puzzle, Moon, Sun, Music, Pen, Shield, Clock, Code2, GitBranch,
  Users, Store, Terminal, MessageCircle, LogOut, FolderGit2, Check,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const app = useAppStore()
const auth = useAuthStore()
const collapsed = computed(() => app.sidebarCollapsed)
const showAccountSwitcher = ref(false)

interface SavedAccount { email: string; nickname: string; avatar_color: string; lastUsed: number }

const savedAccounts = computed<SavedAccount[]>(() => {
  try { return JSON.parse(localStorage.getItem('saved_accounts') || '[]') } catch { return [] }
})

function switchToAccount(acct: SavedAccount) {
  localStorage.setItem('switch_to_account', acct.email)
  auth.logout()
  router.push('/login')
}

function avatarInitial() {
  return (auth.user?.nickname || auth.user?.username || '?')[0].toUpperCase()
}

async function handleLogout() {
  await auth.logout()
  router.push('/login')
}

const themes = [
  { id: 'indigo', color: '#4F46E5' },
  { id: 'blue', color: '#2563EB' },
  { id: 'teal', color: '#0D9488' },
  { id: 'emerald', color: '#059669' },
  { id: 'rose', color: '#E11D48' },
  { id: 'violet', color: '#7C3AED' },
  { id: 'orange', color: '#EA580C' },
  { id: 'amber', color: '#D97706' },
  { id: 'pink', color: '#DB2777' },
  { id: 'cyan', color: '#0891B2' },
  { id: 'stone', color: '#57534E' },
  { id: 'purple', color: '#9333EA' },
]

const navSections = [
  {
    title: '创作',
    items: [
      { path: '/', label: '首页', icon: LayoutDashboard, exact: true },
      { path: '/crawl', label: '热点采集', icon: Flame, feature: 'hot' },
      { path: '/write', label: '写作向导', icon: PenLine, feature: 'write' },
      { path: '/editor', label: '编辑器', icon: FileText, feature: 'editor' },
      { path: '/discussion', label: 'AI 讨论', icon: MessageCircle, feature: 'write' },
    ],
  },
  {
    title: '管理',
    items: [
      { path: '/articles', label: '文章管理', icon: FolderOpen },
      { path: '/models', label: '模型管理', icon: Cpu, feature: 'models' },
      { path: '/platforms', label: '平台管理', icon: Link, feature: 'platforms' },
      { path: '/gallery', label: '图片管理', icon: Image, feature: 'gallery' },
      { path: '/lyrics', label: '歌词管理', icon: Pen, feature: 'lyrics' },
      { path: '/music', label: '音乐管理', icon: Music, feature: 'music' },
      { path: '/collaboration', label: '文档协同', icon: Users, feature: 'write' },
    ],
  },
  {
    title: '工具',
    items: [
      { path: '/marketplace', label: '市场', icon: Store, feature: 'write' },
      { path: '/terminal', label: '终端', icon: Terminal, feature: 'write' },
      { path: '/projects', label: '项目管理', icon: FolderGit2, feature: 'write' },
    ],
  },
  {
    title: '配置',
    items: [
      { path: '/article-types', label: '文章类型', icon: Tags, feature: 'editor' },
      { path: '/html-templates', label: '排版模板', icon: Layout, feature: 'write' },
      { path: '/styles', label: '风格管理', icon: Palette, feature: 'styles' },
      { path: '/skills', label: '写作技能', icon: Puzzle, feature: 'write' },
      { path: '/prompts', label: 'Prompt', icon: Command, feature: 'write' },
      { path: '/code-manage', label: '代码管理', icon: Code2, feature: 'write' },
      { path: '/pipelines', label: '流水线', icon: GitBranch, feature: 'write' },
      { path: '/injections', label: '代码注入', icon: Code2, feature: 'write' },
      { path: '/wechat-accounts', label: '微信账号', icon: Link, feature: 'wechat' },
      { path: '/stats', label: '统计看板', icon: BarChart3, feature: 'stats' },
    ],
  },
]

const filteredSections = computed(() => {
  return navSections.map(section => ({
    ...section,
    items: section.items.filter(item => !item.feature || app.hasLicenseFeature(item.feature)),
  })).filter(section => section.items.length > 0)
})

function isActive(path: string, exact?: boolean) {
  if (exact) return route.path === path
  return route.path.startsWith(path)
}
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-50 flex-col border-r border-divider bg-card transition-[width] duration-300 overflow-hidden overflow-x-hidden"
    :class="[collapsed ? 'w-14 sidebar-collapsed' : 'w-[220px]', 'hidden lg:flex']"
  >
    <!-- Brand -->
    <div
      class="flex items-center h-16 border-b border-divider cursor-pointer select-none flex-shrink-0 gap-2.5 transition-[padding] duration-300"
      :class="collapsed ? 'px-3' : 'px-5'"
      @click="app.toggleSidebar()"
      title="点击切换菜单"
    >
      <div class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary-600 text-xs font-bold text-white shadow-sm">AI</div>
      <span class="font-display text-sm font-bold text-title whitespace-nowrap tracking-wide" :class="collapsed ? 'opacity-0 invisible absolute' : ''">AiArticle</span>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto overflow-x-hidden hide-scrollbar px-3 py-3">
      <div v-for="section in filteredSections" :key="section.title" class="mb-4">
        <p class="mb-0.5 px-2 text-[11px] font-medium tracking-wider text-hint/60 whitespace-nowrap" :class="{ 'opacity-0': collapsed }">
          {{ section.title }}
        </p>
        <div class="space-y-0.5">
          <router-link
            v-for="item in section.items"
            :key="item.path"
            :to="item.path"
            class="nav-item"
            :class="isActive(item.path, item.exact) ? 'active' : ''"
          >
            <component
              :is="item.icon"
              class="h-4 w-4 flex-shrink-0"
            />
            <span class="truncate" :class="{ 'opacity-0 invisible absolute': collapsed }">{{ item.label }}</span>
          </router-link>
        </div>
      </div>
    </nav>

    <!-- Footer -->
    <div class="border-t border-divider px-3 py-3 overflow-visible">
      <!-- User area -->
      <div v-if="auth.isLoggedIn" class="mb-3">
        <router-link
          to="/profile"
          class="flex items-center gap-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          :class="collapsed ? 'justify-center p-1' : 'px-2 py-1.5'"
        >
          <div
            v-if="auth.user?.avatar_url"
            class="h-7 w-7 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-gray-200 dark:ring-gray-700"
          >
            <img :src="auth.user.avatar_url" class="h-full w-full object-cover" alt="" />
          </div>
          <div
            v-else
            class="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            :style="{ backgroundColor: auth.user?.avatar_color || '#4F46E5' }"
          >
            {{ avatarInitial() }}
          </div>
          <div v-if="!collapsed" class="min-w-0 flex-1">
            <div class="text-xs font-medium text-body truncate">{{ auth.user?.nickname || auth.user?.username }}</div>
            <div class="text-[10px] text-hint truncate">@{{ auth.user?.username }}</div>
          </div>
        </router-link>
        <div v-if="!collapsed" class="flex items-center gap-2">
          <button
            class="mt-1 flex items-center gap-1.5 text-[10px] text-hint hover:text-red-500 transition-colors px-2"
            @click="handleLogout"
          >
            <LogOut class="h-3 w-3" />
            退出登录
          </button>
          <div v-if="savedAccounts.length > 1" class="relative">
            <button
              class="mt-1 flex items-center gap-1 text-[10px] text-hint hover:text-body transition-colors px-2"
              @click="showAccountSwitcher = !showAccountSwitcher"
            >
              切换账号
            </button>
            <Transition name="dropdown">
              <div v-if="showAccountSwitcher" class="absolute bottom-full left-0 mb-1 w-44 rounded-lg border border-divider bg-card shadow-xl z-50 overflow-hidden">
                <div class="p-1.5 text-[10px] font-medium text-hint border-b border-divider">切换账号</div>
                <div v-for="acct in savedAccounts" :key="acct.email" class="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer text-xs" @click="switchToAccount(acct)">
                  <span class="h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-semibold text-white flex-shrink-0" :style="{ backgroundColor: acct.avatar_color }">{{ acct.nickname[0] }}</span>
                  <span class="flex-1 truncate text-body">{{ acct.nickname }}</span>
                  <Check v-if="acct.email === (auth.user?.email || auth.user?.username)" class="h-3 w-3 text-primary-600" />
                </div>
              </div>
            </Transition>
          </div>
        </div>
      </div>

      <!-- Expanded layout -->
      <div v-if="!collapsed" class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <span class="inline-flex items-center gap-1" title="Web 模式">
            <Puzzle class="h-3 w-3 text-primary-500" />
          </span>

          <div class="flex items-center gap-2">
            <button
              class="rounded-md p-1 text-body hover:text-title hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              @click="app.toggleDarkMode()"
              :title="app.darkMode ? '切换亮色模式' : '切换暗色模式'"
            >
              <Moon v-if="app.darkMode" class="h-3.5 w-3.5" />
              <Sun v-else class="h-3.5 w-3.5" />
            </button>

            <div class="theme-stack">
              <button
                class="theme-trigger"
                :style="{ backgroundColor: themes.find(t => t.id === app.theme)?.color || '#2563EB' }"
                title="切换主题色"
              />
              <div class="theme-palette">
                <button
                  v-for="(t, i) in themes"
                  :key="t.id"
                  class="theme-dot"
                  :class="{ 'ring-1': app.theme === t.id }"
                  :style="{ backgroundColor: t.color, '--i': i, color: t.color }"
                  :title="t.label"
                  @click="app.setTheme(t.id)"
                />
              </div>
            </div>
          </div>
        </div>
        <!-- License expiry -->
        <div
          v-if="app.licenseExpireDate"
          class="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
          :class="app.licenseExpiringSoon
            ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
            : app.licenseDaysLeft <= 0
              ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'"
          :title="`授权到期: ${app.licenseExpireDate}`"
        >
          <Clock class="h-3.5 w-3.5 flex-shrink-0" />
          <span>{{ app.licenseDaysLeft > 0 ? `剩余 ${app.licenseDaysLeft} 天` : '已过期' }}</span>
        </div>
      </div>

      <!-- Collapsed layout: stacked vertically centered -->
      <div v-else class="flex flex-col items-center gap-2.5">
        <!-- Logout button in collapsed mode -->
        <button
          v-if="auth.isLoggedIn"
          class="rounded-md p-0.5 text-hint hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title="退出登录"
          @click="handleLogout"
        >
          <LogOut class="h-3.5 w-3.5" />
        </button>
        <!-- License dot indicator when collapsed -->
        <div
          v-if="app.licenseExpireDate"
          class="h-1.5 w-1.5 rounded-full flex-shrink-0"
          :class="app.licenseExpiringSoon ? 'bg-amber-500' : app.licenseDaysLeft <= 0 ? 'bg-red-500' : 'bg-emerald-500'"
          :title="`授权 ${app.licenseDaysLeft > 0 ? `剩余 ${app.licenseDaysLeft} 天` : '已过期'}`"
        />
        <button
          class="rounded-md p-0.5 text-body hover:text-title hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          @click="app.toggleDarkMode()"
          :title="app.darkMode ? '切换亮色模式' : '切换暗色模式'"
        >
          <Moon v-if="app.darkMode" class="h-3.5 w-3.5" />
          <Sun v-else class="h-3.5 w-3.5" />
        </button>

        <div class="theme-stack">
          <button
            class="theme-trigger"
            :style="{ backgroundColor: themes.find(t => t.id === app.theme)?.color || '#2563EB' }"
            title="切换主题色"
          />
          <div class="theme-palette">
            <button
              v-for="(t, i) in themes"
              :key="t.id"
              class="theme-dot"
              :class="{ 'ring-1': app.theme === t.id }"
              :style="{ backgroundColor: t.color, '--i': i, color: t.color }"
              :title="t.label"
              @click="app.setTheme(t.id)"
            />
          </div>
        </div>
      </div>
    </div>
  </aside>

  <!-- Mobile bottom TabBar -->
  <nav class="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around h-14 border-t border-divider bg-card">
    <router-link to="/" class="flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs" :class="route.path === '/' ? 'text-primary-600' : 'text-hint'">
      <LayoutDashboard class="h-4 w-4" />
      <span class="text-[10px]">首页</span>
    </router-link>
    <router-link to="/crawl" class="flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs" :class="route.path.startsWith('/crawl') ? 'text-primary-600' : 'text-hint'">
      <Flame class="h-4 w-4" />
      <span class="text-[10px]">热点</span>
    </router-link>
    <router-link to="/write" class="flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs" :class="route.path.startsWith('/write') ? 'text-primary-600' : 'text-hint'">
      <PenLine class="h-4 w-4" />
      <span class="text-[10px]">写作</span>
    </router-link>
    <router-link to="/articles" class="flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs" :class="route.path.startsWith('/articles') ? 'text-primary-600' : 'text-hint'">
      <FileText class="h-4 w-4" />
      <span class="text-[10px]">文章</span>
    </router-link>
    <router-link to="/platforms" class="flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs" :class="route.path.startsWith('/platforms') ? 'text-primary-600' : 'text-hint'">
      <Link class="h-4 w-4" />
      <span class="text-[10px]">平台</span>
    </router-link>
  </nav>
</template>

<style scoped>
.dropdown-enter-active, .dropdown-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: translateY(4px); }
</style>
