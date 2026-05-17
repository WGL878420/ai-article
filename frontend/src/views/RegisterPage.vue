<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { Eye, EyeOff, Loader2 } from 'lucide-vue-next'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const username = ref('')
const nickname = ref('')
const password = ref('')
const confirmPassword = ref('')
const inviteCode = ref('')
const showPassword = ref(false)
const error = ref('')
const loading = ref(false)

// INVITE_MODE is controlled by backend env var, but for UX we can detect it
// For now, show invite code field conditionally — backend will return error if required
const showInviteCode = ref(false)

const usernameValid = computed(() => /^[a-zA-Z0-9_]{3,20}$/.test(username.value) || username.value === '')
const passwordLength = computed(() => password.value.length >= 6 || password.value === '')
const passwordsMatch = computed(() => confirmPassword.value === '' || password.value === confirmPassword.value)

async function handleRegister() {
  error.value = ''
  if (!email.value || !username.value || !password.value) {
    error.value = '请填写所有必填字段'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = '邮箱格式不正确'
    return
  }
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.value)) {
    error.value = '用户名需为3-20位字母、数字或下划线'
    return
  }
  if (password.value.length < 6) {
    error.value = '密码至少需要6位'
    return
  }
  if (password.value !== confirmPassword.value) {
    error.value = '两次密码输入不一致'
    return
  }

  loading.value = true
  const result = await auth.register({
    email: email.value,
    username: username.value,
    nickname: nickname.value || username.value,
    password: password.value,
    invite_code: inviteCode.value || undefined,
  })
  loading.value = false

  if (result.success) {
    router.push('/')
  } else {
    error.value = result.message || '注册失败'
    // If backend says invite code required, show the field
    if (result.message?.includes('邀请码')) {
      showInviteCode.value = true
    }
  }
}
</script>

<template>
  <div class="min-h-screen bg-canvas flex flex-col items-center justify-center p-6">
    <div class="w-full max-w-sm mx-auto">
      <div class="mb-8 text-center">
        <div class="h-12 w-12 rounded-xl bg-primary-600 flex items-center justify-center mx-auto mb-4">
          <span class="text-lg font-bold text-white">AI</span>
        </div>
        <h1 class="text-2xl font-bold text-title">创建账号</h1>
        <p class="text-sm text-hint mt-1">注册你的 AiArticle 账号</p>
      </div>

      <div class="space-y-3.5">
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">邮箱 <span class="text-red-400">*</span></label>
          <input
            v-model="email"
            type="email"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            placeholder="用于登录的邮箱"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-body mb-1.5">用户名 <span class="text-red-400">*</span></label>
          <input
            v-model="username"
            type="text"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            :class="username.value && !usernameValid ? 'border-red-400' : ''"
            placeholder="3-20位字母数字下划线"
          />
          <p v-if="username && !usernameValid" class="text-xs text-red-400 mt-1">用户名需为3-20位字母、数字或下划线</p>
        </div>

        <div>
          <label class="block text-xs font-medium text-body mb-1.5">昵称</label>
          <input
            v-model="nickname"
            type="text"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            placeholder="显示名称（默认使用用户名）"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-body mb-1.5">密码 <span class="text-red-400">*</span></label>
          <div class="relative">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="w-full px-3 py-2 pr-10 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              :class="password && !passwordLength ? 'border-red-400' : ''"
              placeholder="至少6位密码"
            />
            <button
              class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-hint hover:text-body"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" class="h-4 w-4" />
              <Eye v-else class="h-4 w-4" />
            </button>
          </div>
          <p v-if="password && !passwordLength" class="text-xs text-red-400 mt-1">密码至少需要6位</p>
        </div>

        <div>
          <label class="block text-xs font-medium text-body mb-1.5">确认密码 <span class="text-red-400">*</span></label>
          <input
            v-model="confirmPassword"
            :type="showPassword ? 'text' : 'password'"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            :class="confirmPassword && !passwordsMatch ? 'border-red-400' : ''"
            placeholder="再次输入密码"
          />
          <p v-if="confirmPassword && !passwordsMatch" class="text-xs text-red-400 mt-1">两次密码不一致</p>
        </div>

        <div v-if="showInviteCode">
          <label class="block text-xs font-medium text-body mb-1.5">邀请码 <span class="text-red-400">*</span></label>
          <input
            v-model="inviteCode"
            type="text"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            placeholder="输入邀请码"
          />
        </div>

        <div v-if="error" class="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
          {{ error }}
        </div>

        <button
          class="w-full py-2.5 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          :disabled="loading"
          @click="handleRegister"
        >
          <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
          <span>{{ loading ? '注册中...' : '注 册' }}</span>
        </button>
      </div>

      <p class="mt-6 text-center text-sm text-hint">
        已有账号？
        <router-link to="/login" class="text-primary-600 font-medium hover:underline">立即登录</router-link>
      </p>
    </div>
  </div>
</template>
