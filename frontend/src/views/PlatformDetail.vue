<script setup lang="ts">
import { ref, onMounted, nextTick, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { ArrowLeft, Plus, Trash2, LogOut, X, RefreshCw } from 'lucide-vue-next'
import PlatformLogo from '../components/ui/PlatformLogo.vue'
import { usePlatformFloatStore } from '../stores/platform-float'

const route = useRoute()
const floatStore = usePlatformFloatStore()
const router = useRouter()

interface PlatformAccount {
  id: number
  platform_id: number
  label: string
  account_name: string | null
  session_key: string
  auth_status: 'unauthenticated' | 'authenticated' | 'expired'
  last_auth_at: string | null
  created_at: string
}

interface Tab {
  accountId: number
  loading: boolean
}

const platformId = computed(() => Number(route.params.id))
const accounts = ref<PlatformAccount[]>([])
const tabs = ref<Tab[]>([])
const activeTabId = ref<number | null>(null)
const loading = ref(true)
const isElectron = false

const platformMeta: Record<string, { name: string; url: string; logo: string; color: string }> = {
  weixin:       { name: '微信公众号',  url: 'https://mp.weixin.qq.com/',     logo: 'https://res.wx.qq.com/a/wx_fed/assets/res/NTI4MWU5.ico', color: '#07C160' },
  zhihu:        { name: '知乎',        url: 'https://www.zhihu.com/',        logo: 'https://static.zhihu.com/heifetz/favicon.ico',          color: '#0066FF' },
  csdn:         { name: 'CSDN',        url: 'https://www.csdn.net/',         logo: 'https://g.csdnimg.cn/static/logo/favicon32.ico',        color: '#FC5531' },
  juejin:       { name: '掘金',        url: 'https://juejin.cn/',            logo: 'https://lf3-cdn-tos.bytescm.com/obj/static/xitu_juejin_web/favicon.ico', color: '#1E80FF' },
  segmentfault: { name: 'SegmentFault',url: 'https://segmentfault.com/',     logo: 'https://static.segmentfault.com/main_site_next/prod/favicon.ico', color: '#009A61' },
  weibo:        { name: '微博',        url: 'https://weibo.com/',            logo: 'https://weibo.com/favicon.ico',                         color: '#E6162D' },
  toutiao:      { name: '今日头条',    url: 'https://mp.toutiao.com/',       logo: 'https://lf3-static.bytednsdoc.com/obj/eden-cn/upspbovhj/ips/fe/favicon.ico', color: '#E4393C' },
  baijiahao:    { name: '百家号',      url: 'https://baijiahao.baidu.com/',  logo: 'https://baijiahao.baidu.com/favicon.ico',               color: '#DE3D2D' },
  bilibili:     { name: 'B站',         url: 'https://www.bilibili.com/',     logo: 'https://www.bilibili.com/favicon.ico',                  color: '#FB7299' },
  cnblogs:      { name: '博客园',      url: 'https://www.cnblogs.com/',      logo: 'https://www.cnblogs.com/favicon.ico',                   color: '#379E4E' },
  wordpress:    { name: 'WordPress',   url: 'https://wordpress.com/',        logo: 'https://wordpress.com/favicon.ico',                     color: '#21759B' },
  jianshu:      { name: '简书',        url: 'https://www.jianshu.com/',      logo: 'https://cdn2.jianshu.io/assets/web/favicon.ico',        color: '#EA6F5A' },
  oschina:      { name: '开源中国',    url: 'https://www.oschina.net/',      logo: 'https://www.oschina.net/favicon.ico',                   color: '#21B351' },
  tencentcloud: { name: '腾讯云社区',  url: 'https://cloud.tencent.com/developer', logo: 'https://cloud.tencent.com/favicon.ico',           color: '#0052D9' },
  aliyun:       { name: '阿里云开发者',url: 'https://developer.aliyun.com/', logo: 'https://img.alicdn.com/tfs/TB1_ZXuNcfpK1RjSZFOXXa6nFXa-32-32.ico', color: '#FF6A00' },
  cto51:        { name: '51CTO',       url: 'https://www.51cto.com/',        logo: 'https://www.51cto.com/favicon.ico',                     color: '#1271CC' },
  wangyi:       { name: '网易号',      url: 'https://mp.163.com/',           logo: 'https://mp.163.com/favicon.ico',                        color: '#E60012' },
  sohu:         { name: '搜狐号',      url: 'https://mp.sohu.com/',          logo: 'https://mp.sohu.com/favicon.ico',                       color: '#FFD100' },
  qiehao:       { name: '企鹅号',      url: 'https://om.qq.com/',            logo: 'https://om.qq.com/favicon.ico',                         color: '#12B7F5' },
  dayu:         { name: '大鱼号',      url: 'https://mp.dayu.com/',          logo: 'https://mp.dayu.com/favicon.ico', 					   color: '#FF6B35' },
  yidian:       { name: '一点资讯',    url: 'https://www.yidianzixun.com/',  logo: 'https://www.yidianzixun.com/favicon.ico',               color: '#DE2519' },
  tmtpost:      { name: '钛媒体',      url: 'https://www.tmtpost.com/',      logo: 'https://www.tmtpost.com/favicon.ico',                   color: '#2B2B2B' },
  huxiu:        { name: '虎嗅',        url: 'https://www.huxiu.com/',        logo: 'https://www.huxiu.com/favicon.ico',                     color: '#E15B2D' },
  kr36:         { name: '36氪',        url: 'https://36kr.com/',             logo: 'https://36kr.com/favicon.ico',                          color: '#2563EB' },
  woshipm:      { name: '人人都是产品经理', url: 'https://www.woshipm.com/', logo: 'https://www.woshipm.com/favicon.ico',                  color: '#1890FF' },
  v2ex:         { name: 'V2EX',        url: 'https://www.v2ex.com/',         logo: 'https://www.v2ex.com/favicon.ico',                      color: '#778087' },
  xiaohongshu:  { name: '小红书',      url: 'https://www.xiaohongshu.com/',  logo: 'https://fe-platform.xhscdn.com/platform/icon.png',      color: '#FF2442' },
  douban:       { name: '豆瓣',        url: 'https://www.douban.com/',       logo: 'https://www.douban.com/favicon.ico',                    color: '#00B51D' },
  xueqiu:       { name: '雪球',        url: 'https://xueqiu.com/',           logo: 'https://xueqiu.com/favicon.ico',                        color: '#3777FF' },
  infoq:        { name: 'InfoQ',       url: 'https://www.infoq.cn/',         logo: 'https://www.infoq.cn/favicon.ico',                      color: '#2672EC' },
  nowcoder:     { name: '牛客网',      url: 'https://www.nowcoder.com/',     logo: 'https://www.nowcoder.com/favicon.ico',                  color: '#2563EB' },
  github:       { name: 'GitHub',      url: 'https://github.com/',           logo: 'https://github.com/favicon.ico',                        color: '#181717' },
}

const platform = ref<any>(null)

// Tab persistence
const tabsStorageKey = computed(() => `platform-tabs-${platformId.value}`)

function persistTabs() {
  const data = { activeTabId: activeTabId.value, tabs: tabs.value.map(t => t.accountId) }
  localStorage.setItem(tabsStorageKey.value, JSON.stringify(data))
}

function restoreTabs() {
  if (!accounts.value.length) return
  try {
    const raw = localStorage.getItem(tabsStorageKey.value)
    if (!raw) return
    const data = JSON.parse(raw)
    const validIds = accounts.value.map(a => a.id)
    const restoredIds = (data.tabs || []).filter((id: number) => validIds.includes(id))
    tabs.value = restoredIds.map((id: number) => ({ accountId: id, loading: false }))
    if (data.activeTabId && validIds.includes(data.activeTabId)) {
      activeTabId.value = data.activeTabId
    }
    if (platform.value?.type) {
      for (const id of restoredIds) {
        const acc = accounts.value.find(a => a.id === id)
        if (acc) {
          floatStore.addAccount(platformId.value, platform.value.type, {
            id: acc.id,
            platform_id: acc.platform_id,
            label: acc.label,
            account_name: acc.account_name,
            auth_status: acc.auth_status,
          })
        }
      }
    }
  } catch {}
}

watch([tabs, activeTabId], () => persistTabs(), { deep: true })

// Watch for tab query param changes (user clicks account in float panel)
watch(() => route.query.tab, (newTab) => {
  const targetTab = Number(newTab)
  if (!targetTab) return
  if (accounts.value.find(a => a.id === targetTab)) {
    if (!tabs.value.find(t => t.accountId === targetTab)) {
      tabs.value.push({ accountId: targetTab, loading: false })
    }
    activeTabId.value = targetTab
  }
})

onMounted(async () => {
  try {
    const [accRes, platRes] = await Promise.all([
      axios.get('/api/accounts'),
      axios.get(`/api/platforms/${platformId.value}`).catch(() => null),
    ])
    accounts.value = filterPlatformAccounts(accRes.data.data || [])
    if (platRes) platform.value = platRes.data.data
    else if (accounts.value[0]?.platform) platform.value = accounts.value[0].platform
  } catch {
    try { const res = await axios.get('/api/accounts'); accounts.value = filterPlatformAccounts(res.data.data || []) } catch {}
  }
  if (isElectron) await syncAuthStatus()
  restoreTabs()
  loading.value = false

  // Auto-open tab from query param (e.g. ?tab=123 from float panel)
  const targetTab = Number(route.query.tab)
  if (targetTab && accounts.value.find(a => a.id === targetTab)) {
    if (!tabs.value.find(t => t.accountId === targetTab)) {
      tabs.value.push({ accountId: targetTab, loading: false })
    }
    activeTabId.value = targetTab
  }
})

async function syncAuthStatus() {
  try {
    const all = await (window as any).aiarticle.getAllAuthStatus()
    for (const s of all) {
      const acc = accounts.value.find(a => a.id === s.accountId)
      if (acc && acc.auth_status !== s.status) {
        await axios.put(`/api/accounts/${s.accountId}`, { auth_status: s.status, account_name: s.accountName || acc.account_name })
      }
    }
    const res = await axios.get('/api/accounts')
    accounts.value = filterPlatformAccounts(res.data.data || [])
  } catch {}
}

const meta = computed(() => {
  const p = platform.value
  if (!p) return { name: '...', url: '', logo: '', type: '' }
  return platformMeta[p.type] || { name: p.name, url: '', logo: '', type: p.type }
})

function filterPlatformAccounts(list: any[]) {
  const pid = platformId.value
  const ptype = platform.value?.type
  return list.filter((a: any) => a.platform_id === pid || a.platform?.type === ptype)
}

function partition(id: number) { return `persist:acc_${id}` }

const activeAccount = computed(() => accounts.value.find(a => a.id === activeTabId.value))
const activeTab = computed(() => tabs.value.find(t => t.accountId === activeTabId.value))

function openTab(acc: PlatformAccount) {
  if (!tabs.value.find(t => t.accountId === acc.id)) {
    tabs.value.push({ accountId: acc.id, loading: true })
  }
  activeTabId.value = acc.id
  if (platform.value?.type) {
    floatStore.addAccount(platformId.value, platform.value.type, {
      id: acc.id,
      platform_id: acc.platform_id,
      label: acc.label,
      account_name: acc.account_name,
      auth_status: acc.auth_status,
    })
  }
}

function closeTab(accountId: number) {
  tabs.value = tabs.value.filter(t => t.accountId !== accountId)
  if (activeTabId.value === accountId) {
    activeTabId.value = tabs.value.length > 0 ? tabs.value[tabs.value.length - 1].accountId : null
  }
  persistTabs()
  floatStore.removeAccount(platformId.value, accountId)
}

function onWebviewLoad(accountId: number) {
  const tab = tabs.value.find(t => t.accountId === accountId)
  if (tab) tab.loading = false
  // Check auth status after a delay (user may still be logging in)
  setTimeout(() => refreshAccountStatus(accountId), 3000)
  setTimeout(() => refreshAccountStatus(accountId), 8000)
  setTimeout(() => refreshAccountStatus(accountId), 15000)
}

async function refreshAccountStatus(accountId: number) {
  if (!isElectron) return
  const status = await (window as any).aiarticle.checkAuth(accountId)
  const acc = accounts.value.find(a => a.id === accountId)
  if (acc && acc.auth_status !== status.status) {
    await axios.put(`/api/accounts/${accountId}`, {
      auth_status: status.status,
      account_name: status.accountName || acc.account_name,
      last_auth_at: new Date().toISOString(),
    })
    await loadAccounts()
  }
}

async function loadAccounts() {
  try {
    const res = await axios.get('/api/accounts')
    accounts.value = filterPlatformAccounts(res.data.data || [])
  } catch {}
}

function goBack() {
  if (activeTabId.value && tabs.value.length > 1) {
    closeTab(activeTabId.value)
  } else {
    router.push('/platforms')
  }
}

async function addAccount() {
  try {
    await axios.post('/api/accounts', { platform_id: platformId.value, label: `${meta.value.name} ${accounts.value.length + 1}` })
    const res = await axios.get('/api/accounts')
    accounts.value = filterPlatformAccounts(res.data.data || [])
  } catch (e: any) {
    alert(`添加账号失败：${e?.response?.data?.message || e?.message || '未知错误'}`)
  }
}

async function removeAccount(accountId: number) {
  if (!confirm('确定删除？')) return
  if (isElectron) await (window as any).aiarticle.logout(accountId)
  await axios.delete(`/api/accounts/${accountId}`)
  closeTab(accountId)
  accounts.value = accounts.value.filter(a => a.id !== accountId)
}

async function logoutAccount(accountId: number) {
  if (isElectron) await (window as any).aiarticle.logout(accountId)
  await axios.put(`/api/accounts/${accountId}`, { auth_status: 'unauthenticated' })
  const res = await axios.get('/api/accounts')
  accounts.value = filterPlatformAccounts(res.data.data || [])
}

const renamingId = ref<number | null>(null)
const renameVal = ref('')
function startRename(acc: PlatformAccount) { renamingId.value = acc.id; renameVal.value = acc.label; nextTick(() => document.querySelector<HTMLInputElement>('.rename-input')?.select()) }
async function saveRename(id: number) {
  try {
    if (!renameVal.value.trim()) return
    await axios.put(`/api/accounts/${id}`, { label: renameVal.value.trim() })
    const res = await axios.get('/api/accounts')
    accounts.value = filterPlatformAccounts(res.data.data || [])
    renamingId.value = null
  } catch {}
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Tab bar -->
    <div class="flex items-center h-11 bg-canvas border-b border-divider flex-shrink-0 overflow-x-auto hide-scrollbar">
      <button class="h-full flex items-center justify-center w-9 text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex-shrink-0" @click="goBack">
        <ArrowLeft class="h-4 w-4" />
      </button>

      <div class="flex items-center h-full flex-1 min-w-0">
        <!-- Account selector tab -->
        <button
          class="h-full flex items-center gap-1.5 px-4 text-sm font-medium border-r border-divider flex-shrink-0 min-w-[120px] transition-colors"
          :class="!activeTabId ? 'bg-white dark:bg-gray-900 text-title' : 'text-hint hover:bg-gray-50 dark:hover:bg-gray-800/50'"
          @click="activeTabId = null"
        >
          <PlatformLogo :src="meta.logo" size="sm" />
          <span class="truncate max-w-[120px]">{{ meta.name }}</span>
          <span class="text-[10px] text-hint">{{ accounts.length }}</span>
        </button>

        <!-- Open tabs -->
        <template v-for="tab in tabs" :key="tab.accountId">
          <div
            class="h-full flex items-center gap-1.5 pl-4 pr-2 text-sm font-medium border-r border-divider cursor-pointer flex-shrink-0 min-w-[160px] max-w-[320px] transition-colors group justify-between"
            :class="activeTabId === tab.accountId ? 'bg-white dark:bg-gray-900 text-title border-b-2 border-b-primary-500' : 'text-hint hover:bg-gray-50 dark:hover:bg-gray-800/50'"
            @click="activeTabId = tab.accountId"
          >
            <span class="h-1.5 w-1.5 rounded-full flex-shrink-0" :class="accounts.find(a => a.id === tab.accountId)?.auth_status === 'authenticated' ? 'bg-emerald-500' : 'bg-gray-400'" />
            <template v-for="acc in accounts.filter(a => a.id === tab.accountId)" :key="acc.id">
              <span class="truncate">{{ acc.label }}</span>
            </template>
            <template v-if="tab.loading && activeTabId === tab.accountId">
              <span class="h-3 w-3 border border-primary-300 border-t-primary-500 rounded-full animate-spin flex-shrink-0" />
            </template>
            <button
              class="h-4 w-4 flex items-center justify-center rounded text-hint/30 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
              @click.stop="closeTab(tab.accountId)"
            ><X class="h-3 w-3" /></button>
          </div>
        </template>
      </div>

      <button v-if="!activeTabId" class="h-8 my-auto flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 text-xs font-medium text-white hover:bg-primary-500 transition-colors flex-shrink-0" @click="addAccount">
        <Plus class="h-3.5 w-3.5" /> 添加账号
      </button>
    </div>

    <!-- Body -->
    <div class="flex-1 min-h-0">
      <div v-if="loading" class="p-4 space-y-2">
        <div v-for="i in 3" :key="i" class="skeleton h-14 rounded-lg" />
      </div>

      <!-- Account list (no tab selected) -->
      <div v-else-if="!activeTabId" class="h-full overflow-y-auto hide-scrollbar">
        <template v-if="accounts.length">
          <div class="divide-y divide-divider">
            <div
              v-for="acc in accounts"
              :key="acc.id"
              class="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group"
            >
              <span class="h-2.5 w-2.5 rounded-full flex-shrink-0"
                :class="acc.auth_status === 'authenticated' ? 'bg-emerald-500' : acc.auth_status === 'expired' ? 'bg-red-400' : 'bg-gray-300 dark:bg-gray-600'" />
              <div class="flex-1 min-w-0" @click.stop>
                <template v-if="renamingId === acc.id">
                  <input v-model="renameVal" class="rename-input w-full text-sm font-medium bg-white dark:bg-gray-800 border border-divider rounded-md px-2 py-1 outline-none focus:border-primary-500" @keydown.enter="saveRename(acc.id)" @keydown.escape="renamingId = null" @blur="saveRename(acc.id)" />
                </template>
                <template v-else>
                  <p class="text-sm font-medium text-title hover:text-primary-600 cursor-pointer" @click="startRename(acc)">{{ acc.label }}</p>
                </template>
                <p class="text-xs text-hint mt-0.5">
                  {{ acc.auth_status === 'authenticated' ? acc.account_name || '已登录' : acc.auth_status === 'expired' ? '已过期' : '未登录' }}
                  <template v-if="acc.last_auth_at"> · {{ new Date(acc.last_auth_at).toLocaleString('zh-CN', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }) }}</template>
                </p>
              </div>
              <div class="flex items-center gap-1">
                <button
                  class="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                  :class="acc.auth_status === 'authenticated'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/50'
                    : 'bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-950/50'"
                  @click="openTab(acc)"
                >
                  {{ acc.auth_status === 'authenticated' ? '进入' : '登录' }}
                </button>
                <div class="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button class="h-7 w-7 flex items-center justify-center rounded-md text-hint hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20" title="刷新状态" @click.stop="refreshAccountStatus(acc.id); loadAccounts()"><RefreshCw class="h-3.5 w-3.5" /></button>
                  <button v-if="acc.auth_status === 'authenticated'" class="h-7 w-7 flex items-center justify-center rounded-md text-hint hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20" title="登出" @click.stop="logoutAccount(acc.id)"><LogOut class="h-3.5 w-3.5" /></button>
                  <button class="h-7 w-7 flex items-center justify-center rounded-md text-hint hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" title="删除" @click.stop="removeAccount(acc.id)"><Trash2 class="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          </div>
        </template>
        <div v-else class="flex flex-col items-center justify-center py-20">
          <button class="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-2 text-sm font-medium hover:opacity-90" @click="addAccount"><Plus class="h-4 w-4" /> 添加账号</button>
        </div>
      </div>

      <!-- Webviews for all open tabs (keep alive, show/hide) -->
      <template v-else>
        <div v-for="tab in tabs" :key="tab.accountId" v-show="activeTabId === tab.accountId" class="h-full flex flex-col relative">
          <div v-if="tab.loading" class="absolute inset-0 z-10 flex items-center justify-center bg-canvas/90 backdrop-blur-sm">
            <div class="flex flex-col items-center gap-3">
              <div class="h-8 w-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
              <p class="text-sm text-hint">
                正在加载 {{ accounts.find(a => a.id === tab.accountId)?.label || '' }} 的 {{ meta.name }}...
              </p>
            </div>
          </div>
          <webview
            v-if="isElectron"
            :src="meta.url"
            :partition="partition(tab.accountId)"
            class="flex-1 w-full"
            allowpopups
            @did-finish-load="onWebviewLoad(tab.accountId)"
          />
          <iframe
            v-else
            :src="meta.url"
            class="flex-1 w-full border-0"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            @load="onWebviewLoad(tab.accountId)"
          />
        </div>
      </template>
    </div>
  </div>
</template>
