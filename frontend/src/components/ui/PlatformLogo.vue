<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  src: string
  name?: string
  size?: 'sm' | 'md' | 'lg'
}>()

const failed = ref(false)

const containerCls = computed(() => {
  const base = 'flex items-center justify-center rounded-xl overflow-hidden flex-shrink-0'
  if (props.size === 'lg') return `${base} h-12 w-12`
  if (props.size === 'sm') return `${base} h-8 w-8`
  return `${base} h-10 w-10`
})

const imgCls = computed(() => {
  if (props.size === 'lg') return 'h-6 w-6 object-contain'
  if (props.size === 'sm') return 'h-4 w-4 object-contain'
  return 'h-5 w-5 object-contain'
})

const iconCls = computed(() => {
  if (props.size === 'lg') return 'h-6 w-6'
  if (props.size === 'sm') return 'h-4 w-4'
  return 'h-5 w-5'
})

const accentColors: Record<string, string[]> = {
  weixin:       ['#07C160', '#06AD56'],
  zhihu:        ['#0066FF', '#0050CC'],
  csdn:         ['#FC5531', '#E64A2B'],
  juejin:       ['#1E80FF', '#0060DD'],
  segmentfault: ['#009A61', '#008050'],
  weibo:        ['#E6162D', '#CC1428'],
  toutiao:      ['#E4393C', '#CC3336'],
  baijiahao:    ['#DE3D2D', '#C53528'],
  bilibili:     ['#FB7299', '#E85D85'],
  cnblogs:      ['#379E4E', '#2D8A41'],
  wordpress:    ['#21759B', '#1A6080'],
  jianshu:      ['#EA6F5A', '#D15B47'],
  oschina:      ['#21B351', '#1A8F41'],
  tencentcloud: ['#0052D9', '#0041B0'],
  aliyun:       ['#FF6A00', '#E05500'],
  cto51:        ['#1271CC', '#0E5AA3'],
  wangyi:       ['#E60012', '#CC0010'],
  sohu:         ['#FFD100', '#E6B800'],
  qiehao:       ['#12B7F5', '#0E96CC'],
  dayu:         ['#FF6B35', '#E55525'],
  yidian:       ['#DE2519', '#C41E14'],
  tmtpost:      ['#2B2B2B', '#1A1A1A'],
  huxiu:        ['#E15B2D', '#C44825'],
  kr36:         ['#2563EB', '#1D4ED8'],
  woshipm:      ['#1890FF', '#0070E0'],
  v2ex:         ['#778087', '#606870'],
  xiaohongshu:  ['#FF2442', '#E61E3A'],
  douban:       ['#00B51D', '#009417'],
  xueqiu:       ['#3777FF', '#2563EB'],
  infoq:        ['#2672EC', '#1D5ECC'],
  nowcoder:     ['#2563EB', '#1D4ED8'],
  github:       ['#181717', '#0D0D0D'],
}

const colors = computed(() => {
  if (props.name) {
    for (const [key, c] of Object.entries(accentColors)) {
      if (props.name.includes(key) || key.includes(props.name.toLowerCase())) {
        return c
      }
    }
  }
  return ['#6366F1', '#4F46E5']
})

const gradientId = ref('grad-' + Math.random().toString(36).slice(2, 8))
</script>

<template>
  <img
    v-if="src && !failed"
    :src="src"
    :class="[imgCls, 'rounded']"
    @error="failed = true"
  />
  <svg v-else :class="iconCls" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient :id="gradientId" x1="0" y1="0" x2="40" y2="40">
        <stop offset="0%" :stop-color="colors[0]" />
        <stop offset="100%" :stop-color="colors[1]" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="40" height="40" rx="10" :fill="`url(#${gradientId})`" />
    <!-- Platform icon: monitor with globe -->
    <rect x="8" y="10" width="24" height="16" rx="2" fill="rgba(255,255,255,0.2)" />
    <rect x="10" y="12" width="20" height="12" rx="1" fill="white" opacity="0.9" />
    <circle cx="20" cy="18" r="4" fill="rgba(99,102,241,0.15)" stroke="white" stroke-width="1.5" />
    <path d="M16 18a4 4 0 0 1 8 0" stroke="white" stroke-width="1.2" stroke-linecap="round" />
    <line x1="12" y1="26" x2="28" y2="26" stroke="white" stroke-width="1.2" stroke-linecap="round" />
    <line x1="20" y1="26" x2="20" y2="28" stroke="white" stroke-width="1.2" stroke-linecap="round" />
  </svg>
</template>
