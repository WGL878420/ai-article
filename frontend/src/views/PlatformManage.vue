<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ChevronRight } from 'lucide-vue-next'
import PlatformLogo from '../components/ui/PlatformLogo.vue'

const router = useRouter()
import type { Platform } from '../types'

interface PlatformAccount {
  id: number
  platform_id: number
  label: string
  account_name: string | null
  auth_status: 'unauthenticated' | 'authenticated' | 'expired'
  last_auth_at: string | null
}

const platforms = ref<Platform[]>([])
const accounts = ref<PlatformAccount[]>([])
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

onMounted(async () => {
  try {
    const res = await axios.get('/api/platforms')
    if (res.data.data?.length) {
      platforms.value = res.data.data
    } else {
      platforms.value = Object.entries(platformMeta).map(([k, v], i) => ({
        id: i + 1, name: v.name, type: k,
        auth_status: 'unauthorized' as const, auth_info: null, status: 'enabled' as const,
        last_auth_at: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      }))
    }
    await loadAccounts()
  } catch {
    platforms.value = Object.entries(platformMeta).map(([k, v], i) => ({
      id: i + 1, name: v.name, type: k,
      auth_status: 'unauthorized' as const, auth_info: null, status: 'enabled' as const,
      last_auth_at: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }))
  }
  if (isElectron) await syncAuthStatus()
  loading.value = false
})

async function loadAccounts() {
  try { const res = await axios.get('/api/accounts'); accounts.value = res.data.data || [] } catch { accounts.value = [] }
}

async function syncAuthStatus() {
  if (!isElectron) return
  try {
    const all = await (window as any).aiarticle.getAllAuthStatus()
    for (const s of all) {
      const acc = accounts.value.find(a => a.id === s.accountId)
      if (acc && acc.auth_status !== s.status) {
        await axios.put(`/api/accounts/${s.accountId}`, { auth_status: s.status, account_name: s.accountName || acc.account_name })
      }
    }
    await loadAccounts()
  } catch {}
}

function getPlatformAccounts(p: Platform) {
  const pid = p.id
  const ptype = p.type
  return accounts.value.filter(a => a.platform_id === pid || (a as any).platform?.type === ptype)
}
function getMeta(type: string) { return platformMeta[type] || { name: type, url: '', logo: '', color: '#6B7280' } }
const authCount = computed(() => accounts.value.filter(a => a.auth_status === 'authenticated').length)

function openPlatform(p: Platform) {
  router.push(`/platforms/${p.id}`)
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-lg font-semibold text-title">平台管理</h1>
      <p class="text-sm text-hint mt-0.5">{{ accounts.length }} 个账号 · {{ authCount }} 个已登录</p>
    </div>

    <div v-if="loading" class="space-y-2">
      <div v-for="i in 5" :key="i" class="skeleton h-14 rounded-lg" />
    </div>

    <div v-else class="rounded-xl border border-divider overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-divider bg-canvas/50 text-left">
            <th class="px-5 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide w-10"></th>
            <th class="px-0 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide">平台</th>
            <th class="px-5 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide hidden sm:table-cell w-32">账号数</th>
            <th class="px-5 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide hidden md:table-cell w-40">状态</th>
            <th class="px-5 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide w-10"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-divider">
          <tr
            v-for="p in platforms"
            :key="p.id"
            class="group hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors cursor-pointer"
            @click="openPlatform(p)"
          >
            <td class="px-5 py-3">
              <div
                class="flex h-8 w-8 items-center justify-center rounded-lg overflow-hidden flex-shrink-0"
                :style="{ background: `linear-gradient(135deg, ${getMeta(p.type).color}22, ${getMeta(p.type).color}11)` }"
              >
                <PlatformLogo :src="getMeta(p.type).logo" :name="p.type" size="sm" />
              </div>
            </td>
            <td class="py-3">
              <p class="text-sm font-medium text-title">{{ p.name }}</p>
              <p class="text-xs text-hint">
                {{ getMeta(p.type).name }}
                <span v-if="p.type === 'weixin'" class="ml-1.5 inline-flex items-center gap-0.5 text-[10px] text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 rounded-full px-1.5 py-0.5 cursor-pointer hover:underline" @click.stop="router.push('/wechat-accounts')">API 发布</span>
              </p>
            </td>
            <td class="px-5 py-3 hidden sm:table-cell">
              <span v-if="getPlatformAccounts(p).length" class="text-sm text-body font-medium">{{ getPlatformAccounts(p).length }}</span>
              <span v-else class="text-xs text-hint">—</span>
            </td>
            <td class="px-5 py-3 hidden md:table-cell">
              <div class="flex items-center gap-1.5">
                <template v-for="acc in getPlatformAccounts(p).slice(0, 5)" :key="acc.id">
                  <span class="h-2 w-2 rounded-full" :class="acc.auth_status === 'authenticated' ? 'bg-emerald-500' : acc.auth_status === 'expired' ? 'bg-red-400' : 'bg-gray-300 dark:bg-gray-600'" />
                </template>
                <span v-if="getPlatformAccounts(p).length === 0" class="text-xs text-hint">未添加</span>
                <span v-else-if="getPlatformAccounts(p).length > 5" class="text-[10px] text-hint">+{{ getPlatformAccounts(p).length - 5 }}</span>
              </div>
            </td>
            <td class="px-5 py-3 text-right">
              <ChevronRight class="h-4 w-4 text-hint/20 group-hover:text-hint/50 transition-colors inline-block" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
