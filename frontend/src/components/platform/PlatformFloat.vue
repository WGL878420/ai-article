<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePlatformFloatStore } from '../../stores/platform-float'
import { X, GripHorizontal, ChevronDown, ChevronRight, Monitor, ExternalLink, PanelRight, Columns } from 'lucide-vue-next'
import PlatformLogo from '../ui/PlatformLogo.vue'

const store = usePlatformFloatStore()
const router = useRouter()

const expanded = ref(false)
const panelX = ref(0)
const panelY = ref(0)
const dragging = ref(false)
const dragStartX = ref(0)
const dragStartY = ref(0)
const panelStartX = ref(0)
const panelStartY = ref(0)
const panelRef = ref<HTMLElement | null>(null)
const expandedPlatforms = ref<Set<number>>(new Set())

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
  dayu:         { name: '大鱼号',      url: 'https://mp.dayu.com/',          logo: 'https://mp.dayu.com/favicon.ico',                       color: '#FF6B35' },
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

const COLLAPSED_SIZE = 44
const PANEL_WIDTH = 312
const PANEL_MAX_HEIGHT = 480
const GAP = 4

function initPosition() {
  panelX.value = window.innerWidth - COLLAPSED_SIZE - GAP
  panelY.value = window.innerHeight - COLLAPSED_SIZE - GAP
}

function clampPosition() {
  const maxX = window.innerWidth - COLLAPSED_SIZE - GAP
  const maxY = window.innerHeight - COLLAPSED_SIZE - GAP
  panelX.value = Math.max(GAP, Math.min(panelX.value, maxX))
  panelY.value = Math.max(GAP, Math.min(panelY.value, maxY))
}

function clampExpandedPosition() {
  panelX.value = Math.max(GAP, Math.min(panelX.value, window.innerWidth - PANEL_WIDTH - GAP))
  panelY.value = Math.max(GAP, Math.min(panelY.value, window.innerHeight - PANEL_MAX_HEIGHT - GAP))
}

onMounted(() => {
  initPosition()
  window.addEventListener('resize', onResize)
  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
  document.addEventListener('click', onClickOutside, true)
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
  document.removeEventListener('click', onClickOutside, true)
})

watch(() => store.totalAccounts, (val) => {
  if (val === 0) {
    expanded.value = false
  }
})

function onResize() {
  clampPosition()
  if (expanded.value) clampExpandedPosition()
}

function startDrag(e: MouseEvent) {
  dragging.value = true
  dragStartX.value = e.clientX
  dragStartY.value = e.clientY
  panelStartX.value = panelX.value
  panelStartY.value = panelY.value
}

function onMouseMove(e: MouseEvent) {
  if (!dragging.value) return
  const dx = e.clientX - dragStartX.value
  const dy = e.clientY - dragStartY.value
  const size = expanded.value ? PANEL_WIDTH : COLLAPSED_SIZE
  const maxX = window.innerWidth - size - GAP
  const maxY = window.innerHeight - size - GAP
  panelX.value = Math.max(GAP, Math.min(panelStartX.value + dx, maxX))
  panelY.value = Math.max(GAP, Math.min(panelStartY.value + dy, maxY))
}

function onMouseUp() {
  dragging.value = false
  snapToEdge()
}

function snapToEdge() {
  const size = expanded.value ? PANEL_WIDTH : COLLAPSED_SIZE
  const centerX = panelX.value + size / 2
  const centerY = panelY.value + size / 2

  // Snap X: nearest left or right edge
  if (centerX < window.innerWidth / 2) {
    panelX.value = GAP
  } else {
    panelX.value = window.innerWidth - size - GAP
  }

  // Snap Y: nearest top or bottom edge
  if (centerY < window.innerHeight / 2) {
    panelY.value = GAP
  } else {
    panelY.value = window.innerHeight - size - GAP
  }
}

function toggleExpand() {
  expanded.value = !expanded.value
  if (expanded.value) {
    clampExpandedPosition()
  }
}

function collapse() {
  expanded.value = false
}

function onClickOutside(e: MouseEvent) {
  if (!expanded.value || dragging.value) return
  if (panelRef.value && !panelRef.value.contains(e.target as Node)) {
    collapse()
  }
}

function handleAccountClick(platformId: number, accountId: number, platformType: string) {
  if (store.openMode === 'window') {
    const url = platformMeta[platformType]?.url || ''
    if (url) {
      window.open(url, `platform-${platformId}-acc-${accountId}`, 'width=1280,height=800')
    }
  } else {
    router.push(`/platforms/${platformId}?tab=${accountId}`)
    collapse()
  }
}

function goToPlatform(platformId: number, e: Event) {
  e.stopPropagation()
  router.push(`/platforms/${platformId}`)
  collapse()
}

function closeAccount(e: Event, platformId: number, accountId: number) {
  e.stopPropagation()
  store.removeAccount(platformId, accountId)
}

function togglePlatformExpand(platformId: number) {
  const s = new Set(expandedPlatforms.value)
  if (s.has(platformId)) s.delete(platformId)
  else s.add(platformId)
  expandedPlatforms.value = s
}

function cycleMode() {
  store.setOpenMode(store.openMode === 'tab' ? 'window' : 'tab')
}

function getMeta(type: string) {
  return platformMeta[type] || { name: type, logo: '', color: '#6B7280', url: '' }
}
</script>

<template>
  <Teleport to="body">
    <!-- Collapsed pill -->
    <Transition name="float-pill">
      <div
        v-if="!expanded && store.hasOpenAccounts"
        class="fixed z-[60] rounded-full bg-card border border-divider shadow-xl hover:shadow-2xl flex items-center justify-center cursor-pointer select-none"
        :class="dragging ? 'shadow-2xl scale-105' : 'hover:scale-105 snap-smooth'"
        :style="{
          left: panelX + 'px',
          top: panelY + 'px',
          width: COLLAPSED_SIZE + 'px',
          height: COLLAPSED_SIZE + 'px',
        }"
        @click="toggleExpand"
        @mousedown.stop="startDrag"
      >
        <div class="relative">
          <Monitor class="h-5 w-5 text-hint" />
          <span
            v-if="store.totalAccounts > 0"
            class="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-primary-500 text-[10px] font-bold text-white px-1 leading-none"
          >
            {{ store.totalAccounts }}
          </span>
        </div>
      </div>
    </Transition>

    <!-- Expanded panel -->
    <Transition name="float-expand">
      <div
        v-if="expanded"
        ref="panelRef"
        class="fixed z-[60] rounded-xl bg-card border border-divider shadow-2xl flex flex-col overflow-hidden"
        :class="{ 'snap-smooth': !dragging }"
        :style="{
          left: panelX + 'px',
          top: panelY + 'px',
          width: PANEL_WIDTH + 'px',
          maxHeight: PANEL_MAX_HEIGHT + 'px',
        }"
      >
        <!-- Header -->
        <div
          class="flex items-center gap-2 px-3 py-2.5 border-b border-divider cursor-grab active:cursor-grabbing select-none shrink-0"
          @mousedown="startDrag"
        >
          <GripHorizontal class="h-3.5 w-3.5 text-hint shrink-0" />
          <Monitor class="h-4 w-4 text-hint shrink-0" />
          <span class="text-sm font-semibold text-title flex-1">已打开的平台</span>

          <!-- Mode toggle -->
          <button
            class="flex items-center gap-1 h-6 px-2 rounded-full text-[10px] font-medium bg-gray-100 dark:bg-gray-800 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shrink-0"
            :title="store.openMode === 'tab' ? '点击切换到新窗口模式' : '点击切换到定位Tab模式'"
            @click="cycleMode"
          >
            <PanelRight v-if="store.openMode === 'tab'" class="h-3 w-3" />
            <Columns v-else class="h-3 w-3" />
            <span>{{ store.openMode === 'tab' ? '定位Tab' : '新窗口' }}</span>
          </button>

          <button
            class="h-6 w-6 flex items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-hint hover:text-body transition-colors shrink-0"
            @click="collapse"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>

        <!-- Body -->
        <div class="flex-1 overflow-y-auto hide-scrollbar p-2">
          <template v-for="group in store.groups" :key="group.platformId">
            <!-- Platform header -->
            <div
              class="flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group/ph"
              @click="togglePlatformExpand(group.platformId)"
            >
              <PlatformLogo :src="getMeta(group.platformType).logo" :name="group.platformType" size="sm" />
              <span class="text-sm font-medium text-body flex-1 truncate">
                {{ getMeta(group.platformType).name }}
              </span>
              <span
                class="text-[10px] text-hint bg-gray-100 dark:bg-gray-800 rounded-full px-1.5 py-0.5 min-w-[20px] text-center font-medium"
              >
                {{ group.accounts.length }}
              </span>
              <button
                class="h-5 w-5 flex items-center justify-center rounded opacity-0 group-hover/ph:opacity-100 text-hint hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all shrink-0"
                title="前往平台管理"
                @click="goToPlatform(group.platformId, $event)"
              >
                <ExternalLink class="h-3.5 w-3.5" />
              </button>
              <component
                :is="expandedPlatforms.has(group.platformId) ? ChevronDown : ChevronRight"
                class="h-3.5 w-3.5 text-hint shrink-0"
              />
            </div>

            <!-- Account list -->
            <Transition name="float-list">
              <div
                v-if="expandedPlatforms.has(group.platformId)"
                class="ml-1 border-l-2 border-gray-100 dark:border-gray-800 pl-3"
              >
                <div
                  v-for="acc in group.accounts"
                  :key="acc.id"
                  class="flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group/acc"
                  @click="handleAccountClick(group.platformId, acc.id, group.platformType)"
                >
                  <span
                    class="h-2 w-2 rounded-full shrink-0"
                    :class="acc.auth_status === 'authenticated' ? 'bg-emerald-500' : acc.auth_status === 'expired' ? 'bg-red-400' : 'bg-gray-300 dark:bg-gray-600'"
                  />
                  <span class="text-xs text-body truncate flex-1">{{ acc.label }}</span>
                  <button
                    class="h-5 w-5 flex items-center justify-center rounded opacity-0 group-hover/acc:opacity-100 text-hint hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all shrink-0"
                    @click="closeAccount($event, group.platformId, acc.id)"
                  >
                    <X class="h-3 w-3" />
                  </button>
                </div>
              </div>
            </Transition>
          </template>

          <div
            v-if="store.groups.length === 0"
            class="flex flex-col items-center justify-center py-10 text-hint"
          >
            <Monitor class="h-8 w-8 mb-2 opacity-25" />
            <p class="text-xs">暂无打开的账号</p>
            <p class="text-[10px] mt-1 opacity-60">前往平台管理打开账号</p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.float-pill-enter-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.float-pill-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 1, 1);
}
.float-pill-enter-from {
  opacity: 0;
  transform: scale(0.8) translateY(12px);
}
.float-pill-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

.float-expand-enter-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.float-expand-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 1, 1);
}
.float-expand-enter-from {
  opacity: 0;
  transform: scale(0.9) translateY(8px);
}
.float-expand-leave-to {
  opacity: 0;
  transform: scale(0.9) translateY(4px);
}

.float-list-enter-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.float-list-leave-active {
  transition: all 0.15s cubic-bezier(0.4, 0, 1, 1);
}
.float-list-enter-from {
  opacity: 0;
  max-height: 0;
  transform: translateY(-4px);
}
.float-list-enter-to {
  opacity: 1;
  max-height: 500px;
}
.float-list-leave-from {
  opacity: 1;
  max-height: 500px;
}
.float-list-leave-to {
  opacity: 0;
  max-height: 0;
  transform: translateY(-4px);
}

/* Snap animation: only enabled when NOT dragging */
.snap-smooth {
  transition: left 0.3s cubic-bezier(0.16, 1, 0.3, 1), top 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
</style>
