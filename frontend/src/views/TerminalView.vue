<script setup lang="ts">
defineOptions({ name: 'TerminalView' })
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { Terminal } from 'xterm'
import { FitAddon } from '@xterm/addon-fit'
import 'xterm/css/xterm.css'
import { useRoute } from 'vue-router'
import { ArrowLeft, Trash2, Plus, Minus, X, FolderGit2 } from 'lucide-vue-next'
import axios from 'axios'

const route = useRoute()
const tool = route.query.tool as string

interface TerminalTab {
  id: number
  title: string
  term: Terminal | null
  ws: WebSocket | null
  fitAddon: FitAddon
  connected: boolean
}

const tabs = ref<TerminalTab[]>([])
const activeTabId = ref(0)
const tabCounter = ref(0)
const terminalEl = ref<HTMLDivElement | null>(null)
const fontSize = ref(14)
let resizeObserver: ResizeObserver | null = null

// Project context
const showProjectSelector = ref(false)
const availableProjects = ref<any[]>([])
const selectedProjects = ref<any[]>([])

async function loadProjects() {
  try { const res = await axios.get('/api/projects'); availableProjects.value = res.data.data?.filter((p: any) => p.status === 'ready') || [] } catch {}
}

function toggleProject(project: any) {
  const idx = selectedProjects.value.findIndex((p: any) => p.id === project.id)
  if (idx >= 0) selectedProjects.value.splice(idx, 1)
  else selectedProjects.value.push(project)
}

function applyProjectContext(tabWs: WebSocket) {
  if (selectedProjects.value.length === 0) return
  const primary = selectedProjects.value[0]
  const contextFile = `${primary.local_path}/.aiarticle-context.md`

  const cmds = [
    `cd "${primary.local_path}"`,
    `clear`,
    `echo "\\033[1;36m═══════════════════════════════════\\033[0m"`,
    `echo "\\033[1;36m  已加载项目上下文\\033[0m"`,
    `echo "\\033[1;36m  项目: ${primary.name}\\033[0m"`,
    `echo "\\033[1;36m  路径: ${primary.local_path}\\033[0m"`,
  ]

  if (selectedProjects.value.length > 1) {
    const others = selectedProjects.value.slice(1).map((p: any) => p.name).join(', ')
    cmds.push(`echo "\\033[1;36m  关联: ${others}\\033[0m"`)
  }

  cmds.push(`if [ -f "${contextFile}" ]; then echo "\\033[1;32m  ✓ .aiarticle-context.md 索引就绪\\033[0m"; else echo "\\033[1;33m  ⚠ 尚未构建索引\\033[0m"; fi`)
  cmds.push(`echo "\\033[1;36m═══════════════════════════════════\\033[0m"`)

  // Send commands one by one with small delay for shell to process
  let i = 0
  function sendNext() {
    if (i >= cmds.length) { showProjectSelector.value = false; return }
    tabWs.send(cmds[i] + '\r')
    i++
    setTimeout(sendNext, 50)
  }
  sendNext()
}

function createTab(initialCmd?: string): TerminalTab {
  const id = ++tabCounter.value
  const fitAddon = new FitAddon()

  const term = new Terminal({
    cursorBlink: true,
    fontSize: fontSize.value,
    fontFamily: 'Menlo, Monaco, "Courier New", monospace',
    theme: {
      background: '#0d1117',
      foreground: '#c9d1d9',
      cursor: '#58a6ff',
      selectionBackground: '#264f78',
      black: '#484f58', red: '#ff7b72', green: '#3fb950',
      yellow: '#d29922', blue: '#58a6ff', magenta: '#bc8cff',
      cyan: '#39c5cf', white: '#b1bac4',
      brightBlack: '#6e7681', brightRed: '#ffa198', brightGreen: '#56d364',
      brightYellow: '#e3b341', brightBlue: '#79c0ff', brightMagenta: '#d2a8ff',
      brightCyan: '#56d4dd', brightWhite: '#f0f6fc',
    },
  })

  term.loadAddon(fitAddon)

  const tab: TerminalTab = {
    id,
    title: `终端 ${id}`,
    term,
    ws: null,
    fitAddon,
    connected: false,
  }

  // Connect WebSocket
  const wsUrl = `ws://${window.location.hostname}:3001/terminal`
  const ws = new WebSocket(wsUrl)
  tab.ws = ws

  ws.onopen = () => {
    tab.connected = true
    // Send initial terminal dimensions and a newline to trigger prompt
    setTimeout(() => {
      if (ws.readyState === WebSocket.OPEN) {
        const dims = fitAddon.proposeDimensions()
        if (dims) ws.send(JSON.stringify({ type: 'resize', cols: dims.cols, rows: dims.rows }))
        // Send newline to trigger prompt if shell startup is slow
        ws.send('\r')
        if (initialCmd) {
          setTimeout(() => {
            if (ws.readyState === WebSocket.OPEN) ws.send(`${initialCmd}\r`)
          }, 400)
        }
      }
    }, 800)
  }

  ws.onmessage = (event) => {
    tab.term?.write(event.data)
  }

  ws.onclose = () => {
    tab.connected = false
    tab.term?.write('\r\n\x1b[31m已断开\x1b[0m\r\n')
  }

  term.onData((data) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(data)
  })

  tabs.value.push(tab)
  return tab
}

function switchTab(id: number) {
  activeTabId.value = id
  nextTick(() => {
    const tab = tabs.value.find(t => t.id === id)
    if (tab && terminalEl.value) {
      tab.term?.open(terminalEl.value)
      tab.fitAddon.fit()
      tab.term?.focus()
    }
  })
}

function closeTab(id: number) {
  const idx = tabs.value.findIndex(t => t.id === id)
  if (idx === -1) return
  const tab = tabs.value[idx]
  tab.ws?.close()
  tab.term?.dispose()
  tabs.value.splice(idx, 1)
  if (tabs.value.length === 0) {
    activeTabId.value = 0
    createTab()
    switchTab(tabCounter.value)
  } else if (activeTabId.value === id) {
    const next = tabs.value[Math.min(idx, tabs.value.length - 1)]
    switchTab(next.id)
  }
}

function newTab() {
  const tab = createTab()
  switchTab(tab.id)
}

function clearActiveTerminal() {
  tabs.value.find(t => t.id === activeTabId.value)?.term?.clear()
}

function zoomIn() {
  fontSize.value = Math.min(24, fontSize.value + 1)
  tabs.value.forEach(t => { if (t.term) t.term.options.fontSize = fontSize.value; t.fitAddon.fit() })
}

function zoomOut() {
  fontSize.value = Math.max(10, fontSize.value - 1)
  tabs.value.forEach(t => { if (t.term) t.term.options.fontSize = fontSize.value; t.fitAddon.fit() })
}

// Keyboard shortcuts
function onKeyDown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key === 't') {
    e.preventDefault()
    newTab()
  }
  if ((e.metaKey || e.ctrlKey) && e.key === 'w') {
    e.preventDefault()
    closeTab(activeTabId.value)
  }
}

onMounted(async () => {
  await nextTick()
  const initialCmd = tool || undefined
  const tab = createTab(initialCmd)
  activeTabId.value = tab.id
  switchTab(tab.id)
  loadProjects()

  // Resize observer to auto-fit terminals and sync pty size
  if (terminalEl.value) {
    resizeObserver = new ResizeObserver(() => {
      tabs.value.forEach(t => {
        t.fitAddon.fit()
        // Send resize to backend
        if (t.ws?.readyState === WebSocket.OPEN) {
          const dims = t.fitAddon.proposeDimensions()
          if (dims) {
            t.ws.send(JSON.stringify({ type: 'resize', cols: dims.cols, rows: dims.rows }))
          }
        }
      })
    })
    resizeObserver.observe(terminalEl.value)
  }

  document.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  tabs.value.forEach(t => { t.ws?.close(); t.term?.dispose() })
  resizeObserver?.disconnect()
  document.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div class="flex flex-col" style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; gap: 3px;">
    <!-- Toolbar -->
    <div class="flex items-center justify-between px-2 py-1.5 flex-shrink-0 bg-gray-950 border-b border-gray-800 rounded-t-lg">
      <div class="flex items-center gap-2 min-w-0 flex-1">
        <router-link to="/marketplace" class="text-gray-400 hover:text-white transition-colors flex-shrink-0">
          <ArrowLeft class="h-3.5 w-3.5" />
        </router-link>

        <!-- Tabs -->
        <div class="flex items-center gap-0.5 overflow-x-auto flex-1 min-w-0">
          <div
            v-for="tab in tabs"
            :key="tab.id"
            class="flex items-center gap-1.5 rounded-t px-2.5 py-1 text-xs cursor-pointer flex-shrink-0 transition-colors select-none"
            :class="activeTabId === tab.id ? 'bg-[#0d1117] text-gray-200 border-t border-x border-gray-700' : 'text-gray-500 hover:text-gray-300'"
            @click="switchTab(tab.id)"
          >
            <span class="h-2 w-2 rounded-full flex-shrink-0" :class="tab.connected ? 'bg-emerald-500' : 'bg-red-500'" />
            <span class="truncate max-w-[100px]">{{ tab.title }}</span>
            <button
              class="rounded p-0 hover:bg-gray-700 flex-shrink-0"
              @click.stop="closeTab(tab.id)"
              :disabled="tabs.length === 1"
            >
              <X class="h-3 w-3" />
            </button>
          </div>
          <button
            class="rounded p-1 text-gray-500 hover:text-gray-300 hover:bg-gray-800 flex-shrink-0 ml-1"
            @click="newTab"
            title="新建终端 (Cmd+T)"
          >
            <Plus class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div class="flex items-center gap-1 flex-shrink-0 ml-2">
        <span class="text-[10px] text-gray-600">{{ fontSize }}px</span>
        <button class="rounded p-1 text-gray-400 hover:text-white hover:bg-gray-800" @click="zoomOut">
          <Minus class="h-3.5 w-3.5" />
        </button>
        <button class="rounded p-1 text-gray-400 hover:text-white hover:bg-gray-800" @click="zoomIn">
          <Plus class="h-3.5 w-3.5" />
        </button>
        <div class="w-px h-4 bg-gray-700 mx-1" />
        <div class="relative">
          <button class="rounded px-1.5 py-0.5 text-[11px] text-gray-400 hover:text-white hover:bg-gray-800 flex items-center gap-1" @click="showProjectSelector = !showProjectSelector; loadProjects()">
            <FolderGit2 class="h-3.5 w-3.5" />
            {{ selectedProjects.length ? `${selectedProjects.length}个项目` : '上下文' }}
          </button>
          <div v-if="showProjectSelector" class="absolute right-0 top-full mt-1 w-64 rounded-lg border border-gray-700 bg-gray-900 shadow-xl z-50">
            <div class="p-2 text-[10px] text-gray-500 border-b border-gray-800">选择项目上下文</div>
            <div class="max-h-48 overflow-y-auto">
              <div v-if="availableProjects.length === 0" class="p-3 text-[11px] text-gray-500 text-center">暂无就绪项目</div>
              <label
                v-for="p in availableProjects"
                :key="p.id"
                class="flex items-center gap-2 px-3 py-2 hover:bg-gray-800 cursor-pointer text-[11px] text-gray-300"
              >
                <input type="checkbox" :checked="selectedProjects.some((x: any) => x.id === p.id)" @change="toggleProject(p)" class="rounded" />
                <FolderGit2 class="h-3 w-3 text-amber-500 flex-shrink-0" />
                <span class="truncate">{{ p.name }}</span>
              </label>
            </div>
            <div class="p-2 border-t border-gray-800">
              <button class="w-full rounded bg-primary-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-primary-700" @click="applyProjectContext(tabs.find(t => t.id === activeTabId)?.ws!)">应用到当前终端</button>
            </div>
          </div>
        </div>
        <button class="rounded p-1 text-gray-400 hover:text-white hover:bg-gray-800" @click="clearActiveTerminal">
          <Trash2 class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>

    <!-- Terminal Area -->
    <div ref="terminalEl" class="flex-1 min-h-0 bg-[#0d1117] rounded-b-lg overflow-hidden" style="padding: 8px;" />
  </div>
</template>

<style scoped>
</style>
