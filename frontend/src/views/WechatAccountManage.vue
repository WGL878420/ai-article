<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { Plus, Pencil, Trash2, ShieldCheck, ShieldX, Loader2 } from 'lucide-vue-next'
import type { WechatAccount } from '../types'

const accounts = ref<WechatAccount[]>([])
const loading = ref(true)
const showModal = ref(false)
const testing = ref<Record<number, boolean>>({})
const editId = ref<number | null>(null)

const form = ref({
  name: '',
  appid: '',
  secret: '',
  author: '',
})

async function fetchAccounts() {
  try {
    const res = await axios.get('/api/wechat/accounts')
    accounts.value = res.data.data || []
  } catch { /* offline */ }
  loading.value = false
}

function openAdd() {
  editId.value = null
  form.value = { name: '', appid: '', secret: '', author: '' }
  showModal.value = true
}

function openEdit(account: WechatAccount) {
  editId.value = account.id
  form.value = { name: account.name, appid: account.appid, secret: '', author: account.author || '' }
  showModal.value = true
}

async function saveAccount() {
  const payload = {
    name: form.value.name,
    appid: form.value.appid,
    author: form.value.author || undefined,
  } as any

  if (form.value.secret) {
    payload.secret = form.value.secret
  }

  try {
    if (editId.value) {
      await axios.put(`/api/wechat/accounts/${editId.value}`, payload)
    } else {
      if (!form.value.secret) return
      await axios.post('/api/wechat/accounts', { ...payload, secret: form.value.secret })
    }
    showModal.value = false
    await fetchAccounts()
  } catch (e: any) {
    alert(`保存失败：${e?.response?.data?.message || e?.message || '未知错误'}`)
  }
}

async function deleteAccount(id: number) {
  if (!confirm('确定要删除这个微信账号吗？')) return
  await axios.delete(`/api/wechat/accounts/${id}`)
  await fetchAccounts()
}

async function testAccount(id: number) {
  testing.value[id] = true
  try {
    const res = await axios.post(`/api/wechat/accounts/${id}/test`)
    const result = res.data.data
    alert(result.ok ? '连接成功！认证凭据有效。' : `连接失败：${result.errmsg || '未知错误'}`)
  } catch {
    alert('测试请求失败')
  }
  testing.value[id] = false
}

onMounted(fetchAccounts)
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="font-display text-2xl font-bold text-title">微信账号管理</h1>
        <p class="mt-1 text-sm text-hint">管理微信公众号凭据，支持多账号发布到草稿箱</p>
      </div>
      <button
        class="btn btn-primary"
        @click="openAdd"
      >
        <Plus class="h-4 w-4" /> 添加账号
      </button>
    </div>

    <!-- Account list -->
    <div v-if="loading" class="animate-pulse space-y-3">
      <div v-for="i in 3" :key="i" class="h-20 skeleton" />
    </div>

    <div v-else-if="accounts.length" class="space-y-3">
      <div
        v-for="account in accounts"
        :key="account.id"
        class="card card-hover border border-divider p-5"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50">
              <ShieldCheck class="h-5 w-5 text-green-600" />
            </div>
            <div>
              <h3 class="font-semibold text-title">{{ account.name }}</h3>
              <p class="text-sm text-hint">
                AppId: {{ account.appid }} &middot; Secret: {{ account.secret }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button
              class="btn btn-secondary text-xs px-3 py-1.5"
              :disabled="testing[account.id]"
              @click="testAccount(account.id)"
            >
              <Loader2 v-if="testing[account.id]" class="h-3.5 w-3.5 animate-spin" />
              <ShieldCheck v-else class="h-3.5 w-3.5" />
              测试
            </button>
            <button
              class="rounded-lg p-1.5 text-hint hover:text-title hover:bg-canvas transition-colors"
              @click="openEdit(account)"
            >
              <Pencil class="h-4 w-4" />
            </button>
            <button
              class="rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              @click="deleteAccount(account.id)"
            >
              <Trash2 class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="flex flex-col items-center py-16 text-center">
      <ShieldX class="mb-3 h-12 w-12 text-gray-200 dark:text-gray-600" />
      <p class="text-body">还没有配置微信账号</p>
      <p class="mt-1 text-sm text-hint">添加公众号 AppId 和 Secret，即可将文章发布到草稿箱</p>
      <button
        class="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 transition-all"
        @click="openAdd"
      >
        <Plus class="h-4 w-4" /> 添加第一个账号
      </button>
    </div>

    <!-- Add/Edit Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" @click.self="showModal = false">
        <div class="w-full max-w-md card card-raised p-6">
          <h2 class="text-lg font-semibold text-title mb-4">
            {{ editId ? '编辑微信账号' : '添加微信账号' }}
          </h2>

          <form @submit.prevent="saveAccount" class="space-y-4">
            <div>
              <label class="mb-1 block text-sm font-medium text-body">账号名称</label>
              <input
                v-model="form.name"
                required
                placeholder="如：公司号、个人号"
                class="input"
              />
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-body">AppId</label>
              <input
                v-model="form.appid"
                required
                placeholder="wx..."
                class="input font-mono"
              />
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-body">
                AppSecret
                <span v-if="editId" class="text-hint font-normal">（留空则不修改）</span>
              </label>
              <input
                v-model="form.secret"
                :required="!editId"
                :placeholder="editId ? '留空则保留原密钥' : '公众号密钥'"
                class="input font-mono"
              />
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-body">默认作者名 <span class="text-hint font-normal">（可选）</span></label>
              <input
                v-model="form.author"
                placeholder="文章作者署名"
                class="input"
              />
            </div>

            <div class="flex justify-end gap-3 pt-2">
              <button
                type="button"
                class="btn btn-secondary"
                @click="showModal = false"
              >
                取消
              </button>
              <button
                type="submit"
                class="btn btn-primary"
              >
                {{ editId ? '保存' : '添加' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>
