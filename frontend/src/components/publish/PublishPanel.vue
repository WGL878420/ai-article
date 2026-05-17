<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Loader2, Send, ChevronDown, Check } from 'lucide-vue-next'
import axios from 'axios'
import type { PlatformInfo, PlatformAccount, PublishResult } from '@/types'

const props = defineProps<{
  articleId: number
}>()

const loading = ref(true)
const publishing = ref(false)
const pubResult = ref<PublishResult | null>(null)
const platforms = ref<PlatformInfo[]>([])
const accounts = ref<PlatformAccount[]>([])
const selectedPlatformId = ref<number>(0)
const selectedAccountId = ref<number>(0)
const platformOpen = ref(false)
const accountOpen = ref(false)
const platformRef = ref<HTMLElement | null>(null)
const accountRef = ref<HTMLElement | null>(null)

const selectedPlatform = computed(() => platforms.value.find(p => p.id === selectedPlatformId.value))
const platformAccounts = computed(() =>
  accounts.value.filter(a => a.platform_id === selectedPlatformId.value && a.status === 'enabled')
)

const batchable = computed(() => {
  return platforms.value.filter(p =>
    accounts.value.some(a => a.platform_id === p.id && a.status === 'enabled')
  )
})

onMounted(async () => {
  try {
    const [platformsRes] = await Promise.all([
      axios.get('/api/platforms'),
    ])
    const allPlatforms: PlatformInfo[] = platformsRes.data.data || []
    platforms.value = allPlatforms.filter(p => p.status === 'enabled')

    const accountResults = await Promise.all(
      platforms.value.map(p =>
        axios.get(`/api/platforms/${p.id}/accounts`).catch(() => ({ data: { data: [] } }))
      )
    )
    accounts.value = accountResults.flatMap(r => (r.data.data || []))
  } catch { /* ignore */ }
  loading.value = false
  document.addEventListener('click', onClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', onClickOutside)
})

function onClickOutside(e: MouseEvent) {
  if (platformRef.value && !platformRef.value.contains(e.target as Node)) {
    platformOpen.value = false
  }
  if (accountRef.value && !accountRef.value.contains(e.target as Node)) {
    accountOpen.value = false
  }
}

function selectPlatform(p: PlatformInfo) {
  selectedPlatformId.value = p.id
  platformOpen.value = false
  selectedAccountId.value = 0
  const accs = accounts.value.filter(a => a.platform_id === p.id && a.status === 'enabled')
  if (accs.length === 1) selectedAccountId.value = accs[0].id
}

function selectAccount(acc: PlatformAccount) {
  selectedAccountId.value = acc.id
  accountOpen.value = false
}

async function handlePublish() {
  if (!selectedPlatformId.value || !selectedAccountId.value) return
  publishing.value = true
  pubResult.value = null

  try {
    const res = await axios.post('/api/publish/execute', {
      article_id: props.articleId,
      platform_type: selectedPlatform.value?.type,
      account_id: selectedAccountId.value,
    })
    pubResult.value = res.data.data?.result || { platform_type: selectedPlatform.value?.type, success: true }
  } catch (e: any) {
    pubResult.value = {
      platform_type: selectedPlatform.value?.type || '',
      success: false,
      error: e?.response?.data?.message || e.message || '发布失败',
    }
  }
  publishing.value = false
}

async function batchPublish(target: { platform: PlatformInfo; account: PlatformAccount }) {
  publishing.value = true
  pubResult.value = null

  try {
    const res = await axios.post('/api/publish/execute', {
      article_id: props.articleId,
      platform_type: target.platform.type,
      account_id: target.account.id,
    })
    pubResult.value = res.data.data?.result || { platform_type: target.platform.type, success: true }
  } catch (e: any) {
    pubResult.value = {
      platform_type: target.platform.type,
      success: false,
      error: e?.response?.data?.message || e.message || '发布失败',
    }
  }
  publishing.value = false
}
</script>

<template>
  <div class="rounded-xl border border-divider bg-card p-5 space-y-4">
    <div class="flex items-center justify-between">
      <h3 class="text-base font-semibold text-title">发布文章</h3>
      <span v-if="pubResult" class="text-xs" :class="pubResult.success ? 'text-emerald-600' : 'text-red-500'">
        {{ pubResult.success ? '发布成功' : (pubResult.error || '发布失败') }}
      </span>
    </div>

    <div v-if="loading" class="text-sm text-hint py-2">加载中...</div>

    <template v-else>
      <!-- Quick publish row -->
      <div class="flex items-center gap-2">
        <!-- Platform dropdown -->
        <div ref="platformRef" class="relative flex-1 min-w-0">
          <button
            class="w-full flex items-center justify-between gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-body hover:border-gray-300 dark:hover:border-gray-600 focus:border-primary-500 outline-none transition-colors"
            :class="platformOpen ? 'border-primary-500 ring-1 ring-primary-500/20' : ''"
            @click.stop="platformOpen = !platformOpen; accountOpen = false"
          >
            <span :class="!selectedPlatformId ? 'text-hint' : ''">
              {{ selectedPlatform ? selectedPlatform.name : '选择平台...' }}
            </span>
            <ChevronDown class="h-4 w-4 text-hint flex-shrink-0 transition-transform" :class="platformOpen ? 'rotate-180' : ''" />
          </button>
          <Transition name="dropdown">
            <div
              v-if="platformOpen"
              class="absolute top-full left-0 right-0 mt-1 z-30 max-h-56 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-card shadow-xl"
            >
              <button
                v-for="p in platforms"
                :key="p.id"
                class="w-full flex items-center gap-2 px-3 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                :class="selectedPlatformId === p.id ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700' : ''"
                @click="selectPlatform(p)"
              >
                <span
                  class="h-2 w-2 rounded-full flex-shrink-0"
                  :class="p.publish_method === 'server-api' ? 'bg-emerald-500' : 'bg-amber-500'"
                />
                <span class="truncate">{{ p.name }}</span>
                <Check v-if="selectedPlatformId === p.id" class="h-4 w-4 ml-auto flex-shrink-0 text-primary-500" />
              </button>
            </div>
          </Transition>
        </div>

        <!-- Account dropdown -->
        <div v-if="selectedPlatformId" ref="accountRef" class="relative flex-1 min-w-0">
          <button
            class="w-full flex items-center justify-between gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-body hover:border-gray-300 dark:hover:border-gray-600 focus:border-primary-500 outline-none transition-colors disabled:opacity-40"
            :class="accountOpen ? 'border-primary-500 ring-1 ring-primary-500/20' : ''"
            :disabled="publishing || !platformAccounts.length"
            @click.stop="accountOpen = !accountOpen; platformOpen = false"
          >
            <span :class="!selectedAccountId ? 'text-hint' : ''">
              {{ platformAccounts.length
                ? (platformAccounts.find(a => a.id === selectedAccountId)?.label || '选择账号...')
                : '暂无账号'
              }}
            </span>
            <ChevronDown v-if="platformAccounts.length" class="h-4 w-4 text-hint flex-shrink-0 transition-transform" :class="accountOpen ? 'rotate-180' : ''" />
          </button>
          <Transition name="dropdown">
            <div
              v-if="accountOpen && platformAccounts.length"
              class="absolute top-full left-0 right-0 mt-1 z-30 max-h-48 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-card shadow-xl"
            >
              <button
                v-for="acc in platformAccounts"
                :key="acc.id"
                class="w-full flex items-center gap-2 px-3 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                :class="selectedAccountId === acc.id ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700' : ''"
                @click="selectAccount(acc)"
              >
                <span
                  class="h-2 w-2 rounded-full flex-shrink-0"
                  :class="acc.auth_status === 'authenticated' ? 'bg-emerald-500' : 'bg-gray-400'"
                />
                <span class="truncate">{{ acc.label }}</span>
                <Check v-if="selectedAccountId === acc.id" class="h-4 w-4 ml-auto flex-shrink-0 text-primary-500" />
              </button>
            </div>
          </Transition>
        </div>

        <!-- Publish button -->
        <button
          class="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-40 transition-all"
          :disabled="!selectedAccountId || publishing"
          @click="handlePublish"
        >
          <Loader2 v-if="publishing" class="h-4 w-4 animate-spin" />
          <Send v-else class="h-4 w-4" />
          {{ publishing ? '发布中...' : '发布' }}
        </button>
      </div>

      <!-- Account hint -->
      <p v-if="selectedPlatformId && !platformAccounts.length" class="text-xs text-hint">
        该平台暂无可用账号 —
        <router-link :to="`/platforms/${selectedPlatformId}/accounts`" class="text-primary-600 hover:underline">去添加</router-link>
      </p>

      <!-- Batch quick-publish chips -->
      <div v-if="batchable.length" class="border-t border-divider pt-3">
        <p class="text-xs text-hint mb-2">快捷发布</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="bp in batchable"
            :key="bp.id"
            class="inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-xs text-body hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors"
            :disabled="publishing"
            @click="batchPublish({ platform: bp, account: accounts.find(a => a.platform_id === bp.id && a.status === 'enabled')! })"
          >
            <span class="h-1.5 w-1.5 rounded-full" :class="bp.publish_method === 'server-api' ? 'bg-emerald-500' : 'bg-amber-500'" />
            {{ bp.name }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.dropdown-enter-active {
  transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}
.dropdown-leave-active {
  transition: all 0.1s ease-in;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
