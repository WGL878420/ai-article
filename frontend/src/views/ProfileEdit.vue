<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { ArrowLeft, Camera, Save, Loader2 } from 'lucide-vue-next'

const router = useRouter()
const auth = useAuthStore()

const profileForm = reactive({
  nickname: auth.user?.nickname || '',
  bio: auth.user?.bio || '',
})

const passwordForm = reactive({
  old_password: '',
  new_password: '',
  confirm_password: '',
})

const saving = ref(false)
const passwordSaving = ref(false)
const message = ref('')
const passwordMessage = ref('')
const error = ref('')
const passwordError = ref('')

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

async function handleAvatarUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  if (file.size > 5 * 1024 * 1024) {
    error.value = '头像文件不能超过5MB'
    return
  }

  error.value = ''
  saving.value = true
  try {
    await auth.uploadAvatar(file)
  } catch {
    error.value = '头像上传失败'
  }
  saving.value = false
}

async function saveProfile() {
  error.value = ''
  message.value = ''
  saving.value = true

  try {
    await auth.updateProfile({
      nickname: profileForm.nickname,
      bio: profileForm.bio,
    })
    message.value = '资料已保存'
  } catch {
    error.value = '保存失败'
  }
  saving.value = false
}

async function changePassword() {
  passwordError.value = ''
  passwordMessage.value = ''

  if (!passwordForm.old_password || !passwordForm.new_password) {
    passwordError.value = '请填写旧密码和新密码'
    return
  }
  if (passwordForm.new_password.length < 6) {
    passwordError.value = '新密码至少需要6位'
    return
  }
  if (passwordForm.new_password !== passwordForm.confirm_password) {
    passwordError.value = '两次新密码不一致'
    return
  }

  passwordSaving.value = true
  try {
    const res = await auth.changePassword(passwordForm.old_password, passwordForm.new_password)
    if (res.code === 200) {
      passwordMessage.value = '密码修改成功'
      passwordForm.old_password = ''
      passwordForm.new_password = ''
      passwordForm.confirm_password = ''
    } else {
      passwordError.value = res.message || '修改失败'
    }
  } catch (e: any) {
    passwordError.value = e.response?.data?.message || '修改失败'
  }
  passwordSaving.value = false
}
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <div class="flex items-center gap-3 mb-6">
      <button class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-hint" @click="router.back()">
        <ArrowLeft class="h-5 w-5" />
      </button>
      <h1 class="text-xl font-bold text-title">编辑资料</h1>
    </div>

    <!-- Avatar -->
    <div class="rounded-xl border border-divider bg-card p-6 mb-4">
      <h3 class="text-sm font-semibold text-title mb-4">头像</h3>
      <div class="flex items-center gap-4">
        <div
          v-if="auth.user?.avatar_url"
          class="h-16 w-16 rounded-full overflow-hidden ring-2 ring-gray-100 dark:ring-gray-700"
        >
          <img :src="auth.user.avatar_url" class="h-full w-full object-cover" alt="avatar" />
        </div>
        <div
          v-else
          class="h-16 w-16 rounded-full flex items-center justify-center text-xl font-bold text-white ring-2 ring-gray-100 dark:ring-gray-700"
          :style="avatarStyle()"
        >
          {{ avatarInitial() }}
        </div>
        <label class="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-divider text-xs font-medium text-body cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <Camera class="h-3.5 w-3.5" />
          上传头像
          <input type="file" accept="image/*" class="hidden" @change="handleAvatarUpload" />
        </label>
      </div>
    </div>

    <!-- Profile form -->
    <div class="rounded-xl border border-divider bg-card p-6 mb-4">
      <h3 class="text-sm font-semibold text-title mb-4">基本信息</h3>
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">邮箱</label>
          <input
            :value="auth.user?.email"
            disabled
            class="w-full px-3 py-2 rounded-lg border border-divider bg-gray-50 dark:bg-gray-800/50 text-body/50 text-sm cursor-not-allowed"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">用户名</label>
          <input
            :value="'@' + auth.user?.username"
            disabled
            class="w-full px-3 py-2 rounded-lg border border-divider bg-gray-50 dark:bg-gray-800/50 text-body/50 text-sm cursor-not-allowed"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">昵称</label>
          <input
            v-model="profileForm.nickname"
            type="text"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">简介</label>
          <textarea
            v-model="profileForm.bio"
            rows="3"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none"
            placeholder="介绍一下自己..."
          />
        </div>

        <div v-if="error" class="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{{ error }}</div>
        <div v-if="message" class="text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-2 rounded-lg">{{ message }}</div>

        <button
          class="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors"
          :disabled="saving"
          @click="saveProfile"
        >
          <Loader2 v-if="saving" class="h-4 w-4 animate-spin" />
          <Save v-else class="h-4 w-4" />
          保存修改
        </button>
      </div>
    </div>

    <!-- Password change -->
    <div class="rounded-xl border border-divider bg-card p-6">
      <h3 class="text-sm font-semibold text-title mb-4">修改密码</h3>
      <div class="space-y-3.5">
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">旧密码</label>
          <input
            v-model="passwordForm.old_password"
            type="password"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">新密码</label>
          <input
            v-model="passwordForm.new_password"
            type="password"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            placeholder="至少6位"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-body mb-1.5">确认新密码</label>
          <input
            v-model="passwordForm.confirm_password"
            type="password"
            class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-body text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
          />
        </div>

        <div v-if="passwordError" class="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{{ passwordError }}</div>
        <div v-if="passwordMessage" class="text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-2 rounded-lg">{{ passwordMessage }}</div>

        <button
          class="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-divider text-body text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
          :disabled="passwordSaving"
          @click="changePassword"
        >
          <Loader2 v-if="passwordSaving" class="h-4 w-4 animate-spin" />
          修改密码
        </button>
      </div>
    </div>
  </div>
</template>
