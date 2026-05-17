<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { Store, CheckCircle2, Download, Loader2, Terminal } from 'lucide-vue-next'
import { useRouter } from 'vue-router'

const router = useRouter()

interface Tool {
  name: string
  label: string
  description: string
  installCmd: string
  npxCmd: string
  icon: string
  category: string
  installed: boolean
  installing?: boolean
}

const tools = ref<Tool[]>([])
const loading = ref(true)
const installLogs = ref<Record<string, string>>({})
const installing = ref<Record<string, boolean>>({})

onMounted(async () => {
  await loadTools()
  loading.value = false
})

async function loadTools() {
  try {
    const res = await axios.get('/api/marketplace/tools')
    tools.value = res.data.data || []
  } catch { /* offline */ }
}

function startInstall(tool: Tool) {
  installing.value[tool.name] = true
  installLogs.value[tool.name] = ''

  fetch(`/api/marketplace/tools/${tool.name}/install`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }).then(async (response) => {
    const reader = response.body?.getReader()
    if (!reader) return
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      const lines = text.split('\n').filter(l => l.startsWith('data: '))
      for (const line of lines) {
        try {
          const data = JSON.parse(line.slice(6))
          if (data.type === 'log') {
            installLogs.value[tool.name] += data.text
          } else if (data.type === 'done') {
            installLogs.value[tool.name] += '\n' + data.text + '\n'
            installing.value[tool.name] = false
            await loadTools()
          }
        } catch {}
      }
    }
  }).catch(() => {
    installLogs.value[tool.name] += '\n安装请求失败\n'
    installing.value[tool.name] = false
  })
}

function openTerminal(tool: Tool) {
  router.push({ name: 'terminal', query: { tool: tool.name } })
}
</script>

<template>
  <div class="max-w-5xl mx-auto">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold text-title">工具市场</h1>
        <p class="text-sm text-hint mt-0.5">安装和管理 AI 编程工具</p>
      </div>
      <button
        class="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors shadow-sm"
        @click="router.push('/terminal')"
      >
        <Terminal class="h-4 w-4" />
        打开终端
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
    </div>

    <div v-else class="grid gap-4 sm:grid-cols-2">
      <div
        v-for="tool in tools"
        :key="tool.name"
        class="rounded-xl border border-divider bg-card p-5 transition-all duration-200"
      >
        <div class="flex items-start gap-3 mb-3">
          <div
            class="flex-shrink-0 rounded-lg p-2.5"
            :class="tool.installed ? 'bg-emerald-50 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-800'"
          >
            <Store v-if="tool.installed" class="h-5 w-5 text-emerald-600" />
            <Download v-else class="h-5 w-5 text-gray-500" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-semibold text-title">{{ tool.label }}</h3>
              <span v-if="tool.installed" class="inline-flex items-center gap-1 rounded bg-emerald-100 dark:bg-emerald-900/30 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 class="h-3 w-3" /> 已安装
              </span>
            </div>
            <p class="text-xs text-hint mt-1">{{ tool.description }}</p>
            <p class="text-[10px] text-hint/60 mt-1 font-mono">$ {{ tool.installCmd }}</p>
          </div>
        </div>

        <!-- Install Log -->
        <div
          v-if="installLogs[tool.name]"
          class="mb-3 rounded-lg bg-gray-950 text-emerald-400 p-3 font-mono text-[11px] max-h-40 overflow-y-auto whitespace-pre-wrap"
        >{{ installLogs[tool.name] }}</div>

        <!-- Actions -->
        <div class="flex items-center gap-2">
          <button
            v-if="!tool.installed && !installing[tool.name]"
            class="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700 transition-colors"
            @click="startInstall(tool)"
          >
            <Download class="h-3.5 w-3.5" />
            安装
          </button>
          <button
            v-if="installing[tool.name]"
            class="inline-flex items-center gap-1.5 rounded-lg bg-gray-200 dark:bg-gray-700 px-3 py-1.5 text-xs font-medium text-body cursor-not-allowed"
            disabled
          >
            <Loader2 class="h-3.5 w-3.5 animate-spin" />
            安装中...
          </button>
          <button
            v-if="tool.installed"
            class="inline-flex items-center gap-1.5 rounded-lg border border-divider px-3 py-1.5 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            @click="openTerminal(tool)"
          >
            <Terminal class="h-3.5 w-3.5" />
            打开终端
          </button>
          <p v-if="!tool.installed" class="text-[10px] text-hint">
            或 <code class="bg-gray-100 dark:bg-gray-800 px-1 rounded">{{ tool.npxCmd }}</code>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
