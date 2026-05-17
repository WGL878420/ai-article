<template>
  <div class="p-6 max-w-2xl mx-auto">
    <div class="flex items-center gap-3 mb-6">
      <button @click="$router.back()" class="text-hint hover:text-body">
        <ChevronLeft class="h-5 w-5" />
      </button>
      <h1 class="text-xl font-semibold text-body">{{ platform?.name || '平台' }} — 账号管理</h1>
    </div>

    <!-- Account list -->
    <div class="space-y-3 mb-6">
      <div v-if="loading" class="text-sm text-hint">加载中...</div>
      <div v-for="acc in accounts" :key="acc.id" class="rounded-xl border border-border p-4">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-body">{{ acc.label }}</span>
          <span class="text-xs" :class="acc.status === 'enabled' ? 'text-green-600' : 'text-hint'">
            {{ acc.status === 'enabled' ? '已启用' : '已禁用' }}
          </span>
        </div>
        <div class="text-xs text-hint mt-1">
          {{ authTypeLabel(acc.auth_type) }}
          · {{ acc.auth_status }}
        </div>
        <div class="flex gap-2 mt-3">
          <button class="text-xs text-red-500 hover:underline" @click="deleteAccount(acc.id)">删除</button>
        </div>
      </div>
      <div v-if="!loading && !accounts.length" class="text-sm text-hint text-center py-8">
        暂无账号，请添加
      </div>
    </div>

    <!-- Add account form -->
    <div class="rounded-xl border border-border p-4">
      <h3 class="text-sm font-medium text-body mb-3">添加账号</h3>
      <input v-model="newLabel" placeholder="账号名称 (如: 我的公众号)" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body" />

      <template v-if="platform?.publish_method === 'server-api'">
        <template v-if="platform?.type === 'weixin'">
          <input v-model="newAppid" placeholder="AppID" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body" />
          <input v-model="newSecret" type="password" placeholder="AppSecret" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body" />
          <input v-model="newAuthor" placeholder="作者名称 (选填)" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body" />
        </template>
        <template v-else>
          <input v-model="newUrl" placeholder="站点URL (如 https://example.com)" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body" />
          <input v-model="newUsername" placeholder="用户名" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body" />
          <input v-model="newPassword" type="password" placeholder="密码" class="w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body" />
        </template>
      </template>
      <template v-else>
        <p class="text-xs text-hint mb-3">此平台通过浏览器扩展发布，请先在扩展中登录账号</p>
      </template>

      <div v-if="error" class="text-xs text-red-500 mb-2">{{ error }}</div>

      <button
        class="rounded-lg bg-primary px-4 py-2 text-sm text-white disabled:opacity-50"
        :disabled="!newLabel || adding"
        @click="addAccount"
      >
        <Loader2 v-if="adding" class="h-3.5 w-3.5 inline animate-spin mr-1" />
        {{ adding ? '添加中...' : '添加' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import { ChevronLeft, Loader2 } from 'lucide-vue-next'
import type { PlatformInfo, PlatformAccount } from '@/types'

const route = useRoute()
const platformId = Number(route.params.id)

const platform = ref<PlatformInfo | null>(null)
const accounts = ref<PlatformAccount[]>([])
const loading = ref(true)
const adding = ref(false)
const error = ref('')

const newLabel = ref('')
const newAppid = ref('')
const newSecret = ref('')
const newAuthor = ref('')
const newUrl = ref('')
const newUsername = ref('')
const newPassword = ref('')

onMounted(async () => {
  try {
    const [platRes, accRes] = await Promise.all([
      axios.get(`/api/platforms/${platformId}`),
      axios.get(`/api/platforms/${platformId}/accounts`),
    ])
    platform.value = platRes.data.data
    accounts.value = accRes.data.data || []
  } catch { loading.value = false }
})

function authTypeLabel(type: string) {
  const map: Record<string, string> = {
    api_credentials: 'API凭证',
    browser_session: '浏览器会话',
    none: '无需认证',
  }
  return map[type] || type
}

async function addAccount() {
  adding.value = true
  error.value = ''

  try {
    let credentials: any = null
    let platformConfig: any = null

    if (platform.value?.publish_method === 'server-api') {
      if (platform.value.type === 'weixin') {
        if (!newAppid.value || !newSecret.value) {
          error.value = '请填写 AppID 和 AppSecret'
          adding.value = false
          return
        }
        credentials = { appid: newAppid.value, secret: newSecret.value }
        platformConfig = { author: newAuthor.value || '' }
      } else {
        if (!newUrl.value || !newUsername.value || !newPassword.value) {
          error.value = '请填写 URL、用户名和密码'
          adding.value = false
          return
        }
        credentials = { url: newUrl.value, username: newUsername.value, password: newPassword.value }
      }
    }

    const res = await axios.post(`/api/platforms/${platformId}/accounts`, {
      label: newLabel.value,
      auth_type: platform.value?.publish_method === 'server-api' ? 'api_credentials' : 'browser_session',
      credentials,
      platform_config: platformConfig,
    })

    accounts.value.push(res.data.data)

    // Reset form
    newLabel.value = ''
    newAppid.value = ''
    newSecret.value = ''
    newAuthor.value = ''
    newUrl.value = ''
    newUsername.value = ''
    newPassword.value = ''
  } catch (e: any) {
    error.value = e?.response?.data?.message || '添加失败'
  }
  adding.value = false
}

async function deleteAccount(id: number) {
  if (!confirm('确认删除此账号？')) return
  try {
    await axios.delete(`/api/platforms/${platformId}/accounts/${id}`)
    accounts.value = accounts.value.filter(a => a.id !== id)
  } catch (e: any) {
    alert(`删除失败：${e?.response?.data?.message || '未知错误'}`)
  }
}
</script>
