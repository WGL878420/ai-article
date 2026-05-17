<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { Eye, EyeOff, Loader2, ChevronDown, Check, Trash2 } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const account = ref('')
const password = ref('')
const showPassword = ref(false)
const error = ref('')
const loading = ref(false)
const rememberMe = ref(true)
const showAccountList = ref(false)

interface SavedAccount {
  email: string
  nickname: string
  avatar_color: string
  password: string  // base64 encoded (simple obfuscation for local storage)
  lastUsed: number
}

const savedAccounts = ref<SavedAccount[]>([])

onMounted(() => {
  loadSavedAccounts()

  // Check if redirected from account switcher
  const switchTo = localStorage.getItem('switch_to_account')
  if (switchTo) {
    localStorage.removeItem('switch_to_account')
    const found = savedAccounts.value.find(a => a.email === switchTo)
    if (found) {
      account.value = found.email
      password.value = decodePassword(found.password)
    }
    return
  }

  if (savedAccounts.value.length > 0) {
    const last = savedAccounts.value.sort((a, b) => b.lastUsed - a.lastUsed)[0]
    account.value = last.email
    password.value = decodePassword(last.password)
  }
})

function loadSavedAccounts() {
  try {
    const raw = localStorage.getItem('saved_accounts')
    if (raw) savedAccounts.value = JSON.parse(raw)
  } catch {}
}

function saveAccounts() {
  localStorage.setItem('saved_accounts', JSON.stringify(savedAccounts.value))
}

function encodePassword(pwd: string): string {
  return btoa(pwd.split('').map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ (i % 256))).join(''))
}

function decodePassword(encoded: string): string {
  try {
    return atob(encoded).split('').map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ (i % 256))).join('')
  } catch { return '' }
}

async function handleLogin() {
  error.value = ''
  if (!account.value.trim() || !password.value) { error.value = '请输入账号和密码'; return }

  loading.value = true
  const result = await auth.login(account.value, password.value)
  loading.value = false

  if (result.success) {
    // Save credentials if remember me is checked
    if (rememberMe.value) {
      const existing = savedAccounts.value.findIndex(a => a.email === account.value)
      const entry: SavedAccount = {
        email: account.value,
        nickname: auth.user?.nickname || account.value,
        avatar_color: auth.user?.avatar_color || '#4F46E5',
        password: encodePassword(password.value),
        lastUsed: Date.now(),
      }
      if (existing >= 0) {
        savedAccounts.value[existing] = entry
      } else {
        savedAccounts.value.push(entry)
      }
      saveAccounts()
    }

    const redirect = (route.query.redirect as string) || '/'
    router.push(redirect)
  } else {
    error.value = result.message || '登录失败'
  }
}

function switchAccount(acct: SavedAccount) {
  account.value = acct.email
  password.value = decodePassword(acct.password)
  showAccountList.value = false
}

function removeAccount(acct: SavedAccount, e: Event) {
  e.stopPropagation()
  savedAccounts.value = savedAccounts.value.filter(a => a.email !== acct.email)
  saveAccounts()
  if (account.value === acct.email) { account.value = ''; password.value = '' }
}

const accountAbbr = computed(() => {
  const a = savedAccounts.value.find(a => a.email === account.value)
  return a?.nickname?.[0]?.toUpperCase() || account.value[0]?.toUpperCase() || '?'
})
</script>

<template>
  <div class="min-h-screen bg-canvas flex flex-col items-center justify-center p-6">
    <div class="w-full max-w-sm mx-auto">
      <div class="mb-8 text-center">
        <div class="h-12 w-12 rounded-xl bg-primary-600 flex items-center justify-center mx-auto mb-4">
          <span class="text-lg font-bold text-white">AI</span>
        </div>
        <h1 class="text-2xl font-bold text-title">欢迎回来</h1>
        <p class="text-sm text-hint mt-1">登录你的 AiArticle 账号</p>
      </div>

      <!-- Account Switcher -->
      <div v-if="savedAccounts.length > 0" class="mb-4">
        <div class="relative">
          <button
            class="w-full flex items-center gap-2 rounded-lg border border-divider bg-card px-3 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            @click="showAccountList = !showAccountList"
          >
            <span
              class="h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-semibold text-white flex-shrink-0"
              :style="{ backgroundColor: savedAccounts.find(a => a.email === account)?.avatar_color || '#999' }"
            >{{ accountAbbr }}</span>
            <span class="flex-1 text-left truncate">{{ account || '选择账号' }}</span>
            <ChevronDown class="h-4 w-4 text-hint flex-shrink-0" :class="{ 'rotate-180': showAccountList }" />
          </button>

          <Transition name="dropdown">
            <div v-if="showAccountList" class="absolute top-full left-0 right-0 mt-1 rounded-lg border border-divider bg-card shadow-xl z-50 overflow-hidden">
              <div class="max-h-44 overflow-y-auto">
                <div
                  v-for="acct in savedAccounts"
                  :key="acct.email"
                  class="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                  :class="{ 'bg-primary-50 dark:bg-primary-900/20': account === acct.email }"
                  @click="switchAccount(acct)"
                >
                  <span
                    class="h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
                    :style="{ backgroundColor: acct.avatar_color }"
                  >{{ acct.nickname[0] }}</span>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-title truncate">{{ acct.nickname }}</p>
                    <p class="text-[11px] text-hint truncate">{{ acct.email }}</p>
                  </div>
                  <Check v-if="account === acct.email" class="h-4 w-4 text-primary-600 flex-shrink-0" />
                  <button
                    class="p-1 text-hint hover:text-red-500 rounded flex-shrink-0"
                    @click="(e: Event) => removeAccount(acct, e)"
                    title="删除此账号"
                  >
                    <Trash2 class="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">邮箱或用户名</label>
          <input
            v-model="account"
            type="text"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            placeholder="输入邮箱或用户名"
            @keydown.enter="handleLogin"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-body mb-1.5">密码</label>
          <div class="relative">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="w-full px-3 py-2 pr-10 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              placeholder="输入密码"
              @keydown.enter="handleLogin"
            />
            <button
              class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-hint hover:text-body"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" class="h-4 w-4" />
              <Eye v-else class="h-4 w-4" />
            </button>
          </div>
        </div>

        <!-- Remember me -->
        <div class="flex items-center justify-between">
          <label class="flex items-center gap-2 cursor-pointer text-xs text-hint hover:text-body transition-colors">
            <input v-model="rememberMe" type="checkbox" class="rounded border-divider text-primary-600 focus:ring-primary-500" />
            记住密码
          </label>
        </div>

        <div v-if="error" class="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
          {{ error }}
        </div>

        <button
          class="w-full py-2.5 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          :disabled="loading"
          @click="handleLogin"
        >
          <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
          <span>{{ loading ? '登录中...' : '登 录' }}</span>
        </button>
      </div>

      <p class="mt-6 text-center text-sm text-hint">
        还没有账号？
        <router-link to="/register" class="text-primary-600 font-medium hover:underline">立即注册</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.dropdown-enter-active, .dropdown-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
