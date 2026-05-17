<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAppStore } from '../stores/app'
import {
  CheckCircle2, XCircle, AlertTriangle, Clock, Monitor,
  Key, Shield, RefreshCw, FolderOpen, Download, Sparkles,
  Copy, ExternalLink,
} from 'lucide-vue-next'

const app = useAppStore()
const api = (window as any).aiarticle

const loading = ref(true)
const isDev = ref(false)
const licenseResult = ref<any>(null)
const hardwareInfo = ref<any>(null)
const importing = ref(false)
const importMsg = ref('')
const generating = ref(false)
const genResult = ref<{ filePath?: string; license?: any } | null>(null)

const genForm = ref({
  customerName: '本地开发',
  expireDate: '2099-12-31',
  features: {
    write: true, publish: true, hot: true, editor: true,
    gallery: true, models: true, styles: true, stats: true,
    lyrics: true, music: true, wechat: true, platforms: true,
  } as Record<string, boolean>,
})

const featureList = [
  { key: 'write', label: '写作' },
  { key: 'publish', label: '发布' },
  { key: 'hot', label: '热点' },
  { key: 'editor', label: '编辑器' },
  { key: 'gallery', label: '图片' },
  { key: 'models', label: '模型' },
  { key: 'styles', label: '风格' },
  { key: 'stats', label: '统计' },
  { key: 'lyrics', label: '歌词' },
  { key: 'music', label: '音乐' },
  { key: 'wechat', label: '微信' },
  { key: 'platforms', label: '平台' },
]

const selectedFeatures = computed(() =>
  Object.entries(genForm.value.features).filter(([, v]) => v).map(([k]) => k)
)

const featureLabel = (key: string) => featureList.find(f => f.key === key)?.label || key

function toggleAll() {
  const allOn = selectedFeatures.value.length === featureList.length
  for (const f of featureList) {
    genForm.value.features[f.key] = !allOn
  }
}

const keyInfo = ref<any>(null)
const showAdmin = ref(false)
const titleClicks = ref(0)

function onTitleClick() {
  titleClicks.value++
  if (titleClicks.value >= 5) {
    showAdmin.value = true
    titleClicks.value = 0
  }
  setTimeout(() => { titleClicks.value = 0 }, 2000)
}

async function refresh() {
  loading.value = true
  try {
    if (!api?.verifyLicense) {
      licenseResult.value = { error: 'no_electron' }
      loading.value = false
      return
    }
    isDev.value = await api.isDev?.() || false
    const data = await api.verifyLicense()
    licenseResult.value = data.result
    hardwareInfo.value = data.hardware
    keyInfo.value = await api.getDevKey?.()
    if (keyInfo.value?.hasKey) showAdmin.value = true
  } catch (e: any) {
    licenseResult.value = { error: e.message }
  }
  loading.value = false
}

const importKeyMsg = ref('')

async function importSigningKey() {
  importKeyMsg.value = '正在打开文件选择器...'
  try {
    const result = await api.importSigningKey?.()
    if (!result) {
      importKeyMsg.value = '调用失败：API 未就绪'
      setTimeout(() => { importKeyMsg.value = '' }, 4000)
      return
    }
    if (result.canceled) {
      importKeyMsg.value = '已取消'
      setTimeout(() => { importKeyMsg.value = '' }, 2000)
      return
    }
    if (result.success) {
      importKeyMsg.value = result.matchesEmbedded !== false ? '导入成功，正在验证...' : '导入成功，验证密钥匹配...'
      showAdmin.value = true
      setTimeout(refresh, 300)
    } else {
      importKeyMsg.value = '导入失败: ' + (result.error || '未知错误')
      setTimeout(() => { importKeyMsg.value = '' }, 6000)
    }
  } catch (e: any) {
    importKeyMsg.value = '异常: ' + (e.message || '未知错误')
    setTimeout(() => { importKeyMsg.value = '' }, 6000)
  }
}

async function browseAndImport() {
  importing.value = true
  importMsg.value = '正在打开文件选择器...'
  try {
    const result = await api.browseLicenseFile()
    if (result.canceled) { importMsg.value = '已取消'; importing.value = false; return }
    if (result.success) {
      importMsg.value = '已导入，正在验证...'
      await app.fetchLicenseInfo()
      setTimeout(refresh, 500)
    } else {
      importMsg.value = '导入失败'
    }
  } catch (e: any) {
    importMsg.value = '导入失败: ' + e.message
  }
  importing.value = false
  setTimeout(() => { importMsg.value = '' }, 4000)
}

async function generateLicense() {
  if (!hardwareInfo.value?.fingerprint) return
  generating.value = true
  genResult.value = null
  try {
    const result = await api.generateDevLicense({
      licenseId: 'DEV-' + Date.now(),
      customerName: genForm.value.customerName || '未命名',
      expireDate: genForm.value.expireDate,
      features: selectedFeatures.value,
      hardwareFingerprint: hardwareInfo.value.fingerprint,
    })
    genResult.value = result
    if (result.success) {
      await app.fetchLicenseInfo()
      setTimeout(refresh, 500)
    }
  } catch (e: any) {
    genResult.value = { filePath: undefined }
  }
  generating.value = false
}

function copyFingerprint() {
  if (hardwareInfo.value?.fingerprint) {
    navigator.clipboard.writeText(hardwareInfo.value.fingerprint)
  }
}

const statusInfo = computed(() => {
  const r = licenseResult.value
  if (!r) return null
  const map: Record<string, [any, string, string, string]> = {
    no_electron:               [Shield, 'text-amber-500', '未在 Electron 环境', '请通过桌面客户端打开'],
    license_file_not_found:    [XCircle, 'text-amber-500', '未找到授权文件', '请导入或生成授权文件'],
    license_file_read_error:   [XCircle, 'text-red-500', '授权文件读取失败', '文件可能已损坏'],
    license_format_invalid:    [XCircle, 'text-red-500', '授权文件格式无效', '文件可能已损坏'],
    license_signature_invalid: [XCircle, 'text-red-500', '签名验证失败', '文件可能被篡改'],
    license_expired:           [Clock, 'text-amber-500', '授权已过期', `到期日期: ${r.data?.expireDate}`],
    hardware_mismatch:         [Monitor, 'text-amber-500', '设备不匹配', '此授权绑定在其他设备上'],
    public_key_mismatch:       [Key, 'text-amber-500', '版本不兼容', '请重新生成授权文件'],
  }
  if (r.error?.startsWith('time_tamper')) return { icon: AlertTriangle, color: 'text-red-500', msg: '时间校验异常', hint: '系统时间可能被篡改' }
  const m = map[r.error || '']
  if (m) return { icon: m[0], color: m[1], msg: m[2], hint: m[3] }
  if (r.valid && r.data) return { icon: CheckCircle2, color: 'text-emerald-500', msg: '授权有效', hint: `${r.data.customerName}  ·  有效期至 ${r.data.expireDate}` }
  return { icon: XCircle, color: 'text-red-500', msg: '验证失败', hint: r.error || '未知错误' }
})

onMounted(refresh)
</script>

<template>
  <div class="w-full space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="font-display text-2xl font-bold text-title select-none" @click="onTitleClick">授权管理</h1>
        <p class="mt-1 text-sm text-hint">管理软件授权文件，选择导入或本地生成</p>
      </div>
      <button
        class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-hint hover:text-title hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        @click="refresh"
      >
        <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': loading }" />
        刷新
      </button>
    </div>

    <!-- Status Banner -->
    <div v-if="statusInfo" class="card p-5">
      <div class="flex items-center gap-4">
        <div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl"
          :class="statusInfo.color === 'text-emerald-500' ? 'bg-emerald-50 dark:bg-emerald-900/20' :
                 statusInfo.color === 'text-amber-500' ? 'bg-amber-50 dark:bg-amber-900/20' :
                 'bg-red-50 dark:bg-red-900/20'">
          <component :is="statusInfo.icon" class="h-6 w-6" :class="statusInfo.color" />
        </div>
        <div>
          <p class="text-base font-semibold" :class="statusInfo.color">{{ statusInfo.msg }}</p>
          <p class="mt-0.5 text-sm text-hint">{{ statusInfo.hint }}</p>
        </div>
      </div>
    </div>

    <!-- License detail card (when valid) -->
    <div v-if="licenseResult?.valid && licenseResult?.data" class="card p-5">
      <h2 class="mb-4 text-sm font-semibold text-hint tracking-wider uppercase">当前授权</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div><p class="text-xs text-hint">授权 ID</p><p class="mt-0.5 text-sm font-medium text-title">{{ licenseResult.data.licenseId }}</p></div>
        <div><p class="text-xs text-hint">客户</p><p class="mt-0.5 text-sm font-medium text-title">{{ licenseResult.data.customerName }}</p></div>
        <div><p class="text-xs text-hint">到期</p><p class="mt-0.5 text-sm font-medium text-title">{{ licenseResult.data.expireDate }}</p></div>
      </div>
      <div class="mt-3 flex flex-wrap gap-1.5">
        <span v-for="f in licenseResult.data.features" :key="f" class="inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {{ featureLabel(f) }}
        </span>
      </div>
    </div>

    <!-- Import -->
    <div class="card p-5">
      <h2 class="mb-3 text-sm font-semibold text-hint tracking-wider uppercase">导入授权</h2>
      <p class="mb-4 text-sm text-body">从本地文件选择已有的 <code class="rounded bg-canvas px-1.5 py-0.5 text-xs font-mono text-primary-600">license.lic</code></p>
      <div class="flex items-center gap-3">
        <button
          class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-sm"
          :disabled="importing"
          @click="browseAndImport"
        >
          <FolderOpen class="h-4 w-4" />
          {{ importing ? '导入中...' : '选择授权文件' }}
        </button>
        <p v-if="importMsg" class="text-sm" :class="importMsg.includes('失败') || importMsg.includes('已取消') ? 'text-amber-500' : 'text-emerald-600'">{{ importMsg }}</p>
      </div>
    </div>

    <!-- Generate license (only visible when signing key is imported) -->
    <div v-if="keyInfo?.hasKey && keyInfo?.matchesEmbedded" class="card p-5 border-primary-200 dark:border-primary-800">
      <div class="flex items-center gap-2 mb-3">
        <Sparkles class="h-4 w-4 text-primary-500" />
        <h2 class="text-sm font-semibold text-hint tracking-wider uppercase">生成授权文件</h2>
        <span class="inline-flex items-center rounded bg-primary-50 dark:bg-primary-900/20 px-1.5 py-0.5 text-[10px] font-medium text-primary-600">颁发给客户</span>
      </div>
      <p class="mb-4 text-sm text-body">使用已导入的私钥创建绑定目标设备的授权文件，可发给客户使用</p>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label class="block mb-1 text-xs font-medium text-body">客户名称</label>
          <input v-model="genForm.customerName" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-title focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-hint/40" />
        </div>
        <div>
          <label class="block mb-1 text-xs font-medium text-body">到期日期</label>
          <input v-model="genForm.expireDate" type="date" class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-title focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
        </div>
      </div>

      <div class="mb-4">
        <div class="flex items-center justify-between mb-2">
          <label class="text-xs font-medium text-body">功能权限</label>
          <button class="text-xs font-medium text-primary-600 hover:text-primary-500 transition-colors" @click="toggleAll">
            {{ selectedFeatures.length === featureList.length ? '取消全选' : '全选' }} ({{ selectedFeatures.length }}/{{ featureList.length }})
          </button>
        </div>
        <div class="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          <label v-for="f in featureList" :key="f.key"
            class="flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-colors hover:border-primary-300"
            :class="genForm.features[f.key] ? 'border-primary-300 bg-primary-50/50 dark:border-primary-600 dark:bg-primary-900/20' : 'border-divider'">
            <input v-model="genForm.features[f.key]" type="checkbox" class="h-3.5 w-3.5 rounded border-divider text-primary-600 focus:ring-primary-500" />
            <span class="text-sm text-title select-none">{{ f.label }}</span>
          </label>
        </div>
      </div>

      <button
        class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-sm"
        :disabled="generating || !hardwareInfo?.fingerprint"
        @click="generateLicense"
      >
        <Download class="h-4 w-4" />
        {{ generating ? '生成中...' : '生成授权文件' }}
      </button>

      <!-- Result -->
      <div v-if="genResult" class="mt-4 rounded-lg p-4"
        :class="genResult.success ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'">
        <p v-if="genResult.success" class="text-sm font-medium text-emerald-700 dark:text-emerald-400">授权文件已生成</p>
        <p v-else class="text-sm font-medium text-red-600">生成失败</p>
        <p v-if="genResult.filePath" class="mt-1 text-xs font-mono text-body break-all">{{ genResult.filePath }}</p>
      </div>
    </div>

    <!-- Signing key (hidden from regular users; click title 5 times) -->
    <div v-if="showAdmin" class="card p-5">
      <h2 class="mb-3 text-sm font-semibold text-hint tracking-wider uppercase">签发密钥</h2>
      <p class="mb-3 text-sm text-body">导入与 App 内嵌公钥匹配的私钥，即可为客户颁发可用的授权文件</p>
      <div class="flex items-center gap-3 mb-3">
        <button
          class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors shadow-sm disabled:opacity-50"
          @click="importSigningKey"
        >
          <Key class="h-4 w-4" />
          导入私钥 (.pem)
        </button>
        <p v-if="importKeyMsg" class="text-sm" :class="importKeyMsg.includes('成功') || importKeyMsg.includes('验证') ? 'text-emerald-600' : importKeyMsg.includes('取消') ? 'text-hint' : 'text-amber-500'">{{ importKeyMsg }}</p>
      </div>
      <div v-if="keyInfo" class="rounded-lg bg-canvas p-3 text-sm">
        <div class="flex items-center gap-2">
          <span class="text-hint">密钥状态:</span>
          <span v-if="!keyInfo.hasKey" class="text-amber-500">未导入</span>
          <span v-else-if="keyInfo.matchesEmbedded" class="text-emerald-500 font-medium">已就绪 (匹配 App 内嵌公钥)</span>
          <span v-else class="text-amber-500">已导入但指纹不匹配，请导入正确的私钥</span>
        </div>
        <div v-if="keyInfo.fingerprint" class="mt-1 text-xs text-hint font-mono">密钥指纹: {{ keyInfo.fingerprint }}</div>
      </div>
    </div>

    <!-- Hardware -->
    <div v-if="hardwareInfo" class="card p-5">
      <h2 class="mb-3 text-sm font-semibold text-hint tracking-wider uppercase">设备信息</h2>
      <p class="mb-3 text-sm text-body">此指纹与授权文件绑定，发送给管理员以获取正式授权</p>
      <div class="relative rounded-lg bg-canvas p-4">
        <p class="text-xs text-hint mb-1">硬件指纹</p>
        <p class="font-mono text-sm text-title break-all pr-8 select-all">{{ hardwareInfo.fingerprint }}</p>
        <button class="absolute right-3 top-3 rounded-md p-1 text-hint hover:text-title hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" title="复制" @click="copyFingerprint">
          <Copy class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>
