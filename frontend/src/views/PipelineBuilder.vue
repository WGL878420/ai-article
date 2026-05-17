<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue'
import axios from 'axios'
import { GitBranch, Plus, Trash2, Play, ArrowDown, GripVertical, Save, X, Code2, ChevronDown } from 'lucide-vue-next'

interface Module {
  id: number
  name: string
  description: string | null
  injection_type: string
  code: string
  params_schema: string | null
  output_key: string | null
  category: string | null
  is_active: boolean
}

interface StepConfig {
  module_id: number
  params: Record<string, string>
}

interface Pipeline {
  id: number
  name: string
  description: string | null
  steps: string
  is_active: boolean
}

const modules = ref<Module[]>([])
const pipelines = ref<Pipeline[]>([])
const loading = ref(true)
const showForm = ref(false)
const editing = ref<Pipeline | null>(null)
const pipelineName = ref('')
const pipelineDesc = ref('')
const steps = ref<StepConfig[]>([])
const executing = ref(false)
const execResult = ref<{ steps: Array<{ module_name: string; content: string }>; finalOutput: string } | null>(null)
const showExecResult = ref(false)

const typeIcons: Record<string, string> = {
  content: '📄', page_script: '⚡', page_style: '🎨', prompt: '💬', platform: '📤',
}

const moduleMap = computed(() => {
  const map = new Map<number, Module>()
  for (const m of modules.value) map.set(m.id, m)
  return map
})

onMounted(async () => {
  try {
    const [modRes, pipeRes] = await Promise.all([
      axios.get('/api/injections'),
      axios.get('/api/pipelines'),
    ])
    modules.value = (modRes.data.data || []).filter((m: Module) => m.is_active)
    pipelines.value = pipeRes.data.data || []
  } catch {}
  loading.value = false
})

function openNew() {
  editing.value = null
  pipelineName.value = ''
  pipelineDesc.value = ''
  steps.value = []
  showForm.value = true
}

function openEdit(p: Pipeline) {
  editing.value = p
  pipelineName.value = p.name
  pipelineDesc.value = p.description || ''
  try { steps.value = JSON.parse(p.steps) } catch { steps.value = [] }
  showForm.value = true
}

function addStep() {
  const firstModule = modules.value[0]
  if (!firstModule) return
  steps.value.push({ module_id: firstModule.id, params: {} })
}

function removeStep(index: number) {
  steps.value.splice(index, 1)
}

function moveStepUp(index: number) {
  if (index === 0) return
  const item = steps.value[index]
  steps.value.splice(index, 1)
  steps.value.splice(index - 1, 0, item)
}

function moveStepDown(index: number) {
  if (index === steps.value.length - 1) return
  const item = steps.value[index]
  steps.value.splice(index, 1)
  steps.value.splice(index + 1, 0, item)
}

function updateStepModule(index: number, moduleId: number) {
  steps.value[index].module_id = moduleId
  steps.value[index].params = {}
}

function getStepModule(index: number): Module | undefined {
  return moduleMap.value.get(steps.value[index]?.module_id)
}

function getStepParams(index: number): Array<{ name: string; type: string; default: string; description: string }> {
  const mod = getStepModule(index)
  if (!mod?.params_schema) return []
  try { return JSON.parse(mod.params_schema) } catch { return [] }
}

async function savePipeline() {
  if (!pipelineName.value) return
  try {
    const payload = { name: pipelineName.value, description: pipelineDesc.value, steps: steps.value }
    if (editing.value?.id) {
      await axios.put(`/api/pipelines/${editing.value.id}`, payload)
    } else {
      await axios.post('/api/pipelines', payload)
    }
    showForm.value = false
    const res = await axios.get('/api/pipelines')
    pipelines.value = res.data.data || []
  } catch (e: any) {
    alert(`保存失败：${e?.response?.data?.message || e?.message || '未知错误'}`)
  }
}

async function executePipe(p: Pipeline) {
  executing.value = true
  execResult.value = null
  showExecResult.value = true
  try {
    const res = await axios.post(`/api/pipelines/${p.id}/execute`, { article: {} })
    execResult.value = res.data.data
  } catch (e: any) {
    execResult.value = { error: e?.response?.data?.message || e?.message || '执行失败' }
  }
  executing.value = false
}

async function removePipe(p: Pipeline) {
  if (!confirm('确定删除此流水线？')) return
  try {
    await axios.delete(`/api/pipelines/${p.id}`)
    pipelines.value = pipelines.value.filter(x => x.id !== p.id)
  } catch (e: any) {
    alert(`删除失败：${e?.response?.data?.message || '未知错误'}`)
  }
}

async function togglePipe(p: Pipeline) {
  try {
    await axios.put(`/api/pipelines/${p.id}/toggle`)
    const res = await axios.get('/api/pipelines')
    pipelines.value = res.data.data || []
  } catch (e: any) {
    alert(`操作失败：${e?.response?.data?.message || '未知错误'}`)
  }
}

function truncate(s: string, n: number) { return s.length > n ? s.substring(0, n) + '...' : s }
</script>

<template>
  <div class="w-full space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <GitBranch class="h-6 w-6 text-primary-500" />
        <h1 class="font-display text-2xl font-bold text-title">流水线编排</h1>
        <span class="text-sm text-hint">({{ pipelines.length }} 条)</span>
      </div>
      <button class="btn btn-primary" @click="openNew"><Plus class="h-4 w-4" /> 新建流水线</button>
    </div>
    <p class="text-sm text-hint -mt-4">将代码模块像搭积木一样串联，上一步的输出自动成为下一步的输入。</p>

    <!-- Quick start templates -->
    <div v-if="modules.length && !pipelines.length && !loading" class="rounded-xl border border-dashed border-gray-300 dark:border-gray-600 p-5 bg-canvas/30">
      <p class="text-sm font-medium text-body mb-3">快速开始 — 一键创建常见流水线</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <button
          class="text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-sm transition-all bg-white dark:bg-gray-900"
          @click="openNew(); nextTick(() => { pipelineName = '文章排版流水线'; pipelineDesc = '自动生成目录 + 信息卡片 + CTA按钮';
            const toc = modules.find(m => m.name.includes('目录')); const info = modules.find(m => m.name.includes('信息卡片')); const cta = modules.find(m => m.name.includes('CTA'));
            steps = []; if(toc) steps.push({module_id:toc.id,params:{color:'#3B82F6'}}); if(info) steps.push({module_id:info.id,params:{author:'作者',date:new Date().toISOString().slice(0,10),read_time:'8',avatar_text:'A',color:'#3B82F6'}}); if(cta) steps.push({module_id:cta.id,params:{message:'觉得有用？分享给朋友吧',button_text:'关注我',link:'#',color:'#3B82F6'}})
          })"
        >
          <div class="text-sm font-medium text-title">📄 文章排版流水线</div>
          <div class="text-xs text-hint mt-1">目录 → 信息卡 → CTA 按钮</div>
        </button>
        <button
          class="text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-sm transition-all bg-white dark:bg-gray-900"
          @click="openNew(); nextTick(() => { pipelineName = '页面增强流水线'; pipelineDesc = '阅读进度 + 代码高亮 + 分享按钮';
            const progress = modules.find(m => m.name.includes('进度条')); const code = modules.find(m => m.name.includes('代码块')); const share = modules.find(m => m.name.includes('分享'));
            steps = []; if(progress) steps.push({module_id:progress.id,params:{color:'#8B5CF6'}}); if(code) steps.push({module_id:code.id,params:{color:'#8B5CF6'}}); if(share) steps.push({module_id:share.id,params:{title:''}})
          })"
        >
          <div class="text-sm font-medium text-title">✨ 页面增强流水线</div>
          <div class="text-xs text-hint mt-1">进度条 → 代码高亮 → 分享按钮</div>
        </button>
        <button
          class="text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-sm transition-all bg-white dark:bg-gray-900"
          @click="openNew(); nextTick(() => { pipelineName = 'SEO 优化流水线'; pipelineDesc = '关键词注入 + 文章信息卡';
            const seo = modules.find(m => m.name.includes('SEO') || m.name.includes('关键词')); const info = modules.find(m => m.name.includes('信息卡片'));
            steps = []; if(seo) steps.push({module_id:seo.id,params:{keywords:'AI, 人工智能'}}); if(info) steps.push({module_id:info.id,params:{author:'作者',date:new Date().toISOString().slice(0,10),read_time:'6',avatar_text:'A',color:'#10B981'}})
          })"
        >
          <div class="text-sm font-medium text-title">🔍 SEO 优化流水线</div>
          <div class="text-xs text-hint mt-1">关键词注入 → 信息卡片</div>
        </button>
      </div>
    </div>

    <!-- Pipeline list -->
    <div v-if="loading" class="space-y-3">
      <div v-for="i in 3" :key="i" class="skeleton h-24 rounded-xl" />
    </div>

    <div v-else-if="pipelines.length" class="space-y-3">
      <div v-for="p in pipelines" :key="p.id" class="card p-4 transition-all" :class="p.is_active ? '' : 'opacity-50'">
        <div class="flex items-start justify-between mb-3">
          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-semibold text-title">{{ p.name }}</h3>
              <span
                class="relative inline-flex h-4 w-7 items-center rounded-full transition-colors flex-shrink-0"
                :class="p.is_active ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'"
                @click.stop="togglePipe(p)"
              >
                <span class="inline-block h-3 w-3 rounded-full bg-white transition-transform shadow-sm" :class="p.is_active ? 'translate-x-[14px]' : 'translate-x-[2px]'" />
              </span>
            </div>
            <p v-if="p.description" class="text-xs text-hint mt-0.5">{{ p.description }}</p>
          </div>
          <div class="flex items-center gap-1">
            <button class="rounded px-2 py-1 text-xs text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 font-medium" @click.stop="executePipe(p)" :disabled="executing">
              <Play class="h-3.5 w-3.5 inline" /> 运行
            </button>
            <button class="rounded px-2 py-1 text-xs text-hint hover:text-body" @click.stop="openEdit(p)">编辑</button>
            <button class="rounded p-1 text-xs text-red-400 hover:text-red-600" @click.stop="removePipe(p)"><Trash2 class="h-3.5 w-3.5" /></button>
          </div>
        </div>
        <!-- Visual step flow -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <template v-for="(step, i) in (() => { try { return JSON.parse(p.steps) } catch { return [] } })()" :key="i">
            <span v-if="i > 0" class="text-primary-400 font-bold mx-0.5">→</span>
            <span class="inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-1 text-xs">
              <span class="text-[10px] font-bold text-primary-500">{{ i + 1 }}</span>
              {{ typeIcons[(moduleMap.get(step.module_id)?.injection_type) || 'content'] }}
              {{ moduleMap.get(step.module_id)?.name || '未知' }}
            </span>
          </template>
        </div>
      </div>
    </div>

    <!-- Builder Dialog — redesigned -->
    <Teleport to="body">
      <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30" @click.self="showForm = false">
        <div class="w-full max-w-3xl card card-raised p-0 max-h-[90vh] overflow-hidden flex flex-col">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-divider">
            <div>
              <h3 class="text-lg font-semibold">{{ editing?.id ? '编辑流水线' : '新建流水线' }}</h3>
              <p class="text-xs text-hint mt-0.5">像搭积木一样，把代码模块串联起来</p>
            </div>
            <button class="rounded-full p-1.5 text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800" @click="showForm = false"><X class="h-4 w-4" /></button>
          </div>

          <!-- Body -->
          <div class="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            <div class="grid grid-cols-2 gap-3">
              <div><label class="block text-xs font-medium text-body mb-1">流水线名称</label><input v-model="pipelineName" class="input w-full text-sm" placeholder="例如：文章发布前自动排版" /></div>
              <div><label class="block text-xs font-medium text-body mb-1">描述（可选）</label><input v-model="pipelineDesc" class="input w-full text-sm" placeholder="简短描述这条流水线的用途" /></div>
            </div>

            <!-- Steps area -->
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm font-medium text-body">处理步骤 <span class="text-xs text-hint font-normal">({{ steps.length }} 步)</span></span>
                <button class="inline-flex items-center gap-1 rounded-lg bg-primary-50 dark:bg-primary-900/20 px-3 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors" @click="addStep"><Plus class="h-3.5 w-3.5" /> 添加步骤</button>
              </div>

              <!-- Empty state -->
              <div v-if="!steps.length" class="rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 p-8 text-center">
                <GitBranch class="mx-auto h-8 w-8 text-gray-300 mb-3" />
                <p class="text-sm text-hint mb-1">还没有添加步骤</p>
                <p class="text-xs text-hint mb-4">点击上方"添加步骤"开始搭建，或从下方快速模板开始</p>
                <div class="flex items-center justify-center gap-2">
                  <button v-for="m in modules.slice(0,4)" :key="m.id" class="rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs text-hint hover:text-body hover:border-primary-300 transition-colors" @click="steps.push({module_id:m.id,params:{}})">
                    {{ typeIcons[m.injection_type] }} {{ m.name }}
                  </button>
                </div>
              </div>

              <!-- Step list — visual flow -->
              <div v-else class="space-y-0">
                <div v-for="(step, i) in steps" :key="i">
                  <!-- Connector line -->
                  <div v-if="i > 0" class="flex justify-center py-1">
                    <div class="flex items-center gap-1 text-[10px] text-primary-400 font-mono">
                      <svg width="12" height="20" class="text-primary-300"><line x1="6" y1="0" x2="6" y2="18" stroke="currentColor" stroke-width="2" stroke-dasharray="3,2"/><polygon points="0,14 6,20 12,14" fill="currentColor"/></svg>
                      <span>自动传入上一步结果</span>
                    </div>
                  </div>

                  <!-- Step card -->
                  <div class="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden">
                    <!-- Step header -->
                    <div class="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800/50">
                      <span class="flex items-center justify-center w-7 h-7 rounded-full bg-primary-600 text-white text-xs font-bold shadow-sm">{{ i + 1 }}</span>
                      <div class="flex-1">
                        <select class="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-2.5 py-1.5 text-sm font-medium outline-none focus:border-primary-400" :value="step.module_id" @change="updateStepModule(i, Number(($event.target as HTMLSelectElement).value))">
                          <option v-for="m in modules" :key="m.id" :value="m.id">{{ typeIcons[m.injection_type] }} {{ m.name }} — {{ m.description || '无描述' }}</option>
                        </select>
                      </div>
                      <div class="flex items-center gap-0.5">
                        <button class="rounded p-1.5 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" @click="moveStepUp(i)" :disabled="i === 0" title="上移">↑</button>
                        <button class="rounded p-1.5 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" @click="moveStepDown(i)" :disabled="i === steps.length - 1" title="下移">↓</button>
                        <button class="rounded p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" @click="removeStep(i)" title="删除"><X class="h-3.5 w-3.5" /></button>
                      </div>
                    </div>

                    <!-- Step body — params -->
                    <div v-if="getStepParams(i).length" class="px-4 py-3 border-t border-gray-100 dark:border-gray-800">
                      <div class="text-[11px] font-medium text-hint mb-2 uppercase tracking-wider">参数配置</div>
                      <div class="grid grid-cols-2 gap-2">
                        <div v-for="param in getStepParams(i)" :key="param.name" class="flex flex-col gap-0.5">
                          <label class="text-[11px] text-hint">{{ param.name }} <span v-if="param.description" class="opacity-50">— {{ param.description }}</span></label>
                          <input
                            v-model="step.params[param.name]"
                            class="h-7 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 text-xs outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-400/20"
                            :placeholder="param.default || '请输入...'"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Output hint -->
                    <div v-if="getStepModule(i)?.output_key" class="px-4 py-2 border-t border-gray-100 dark:border-gray-800 bg-amber-50/50 dark:bg-amber-900/10 text-[10px] text-amber-700 dark:text-amber-400">
                      📤 输出键: <code class="font-mono bg-amber-100 dark:bg-amber-800/50 px-1 rounded">{{ getStepModule(i)?.output_key }}</code>
                       — 后续步骤用 <code class="font-mono bg-amber-100 dark:bg-amber-800/50 px-1 rounded">&#123;&#123;step.{{ getStepModule(i)?.output_key }}&#125;&#125;</code> 引用
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tips -->
            <div v-if="steps.length >= 1" class="rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-3 text-xs text-blue-800 dark:text-blue-300 space-y-1">
              <p><strong>💡 模板变量速查：</strong></p>
              <p><code v-pre class="bg-blue-100 dark:bg-blue-800/50 px-1 rounded">{{params.xxx}}</code> — 当前步骤的参数值</p>
              <p><code v-pre class="bg-blue-100 dark:bg-blue-800/50 px-1 rounded">{{prev}}</code> — 上一步的完整输出</p>
              <p v-if="steps.length > 1"><code v-pre class="bg-blue-100 dark:bg-blue-800/50 px-1 rounded">{{step.xxx}}</code> — 引用指定步骤的输出</p>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex justify-end gap-2 px-6 py-4 border-t border-divider bg-gray-50/50 dark:bg-gray-900/50">
            <button class="rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-2 text-sm text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" @click="showForm = false">取消</button>
            <button class="rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-40 transition-all" @click="savePipeline" :disabled="!pipelineName || !steps.length">
              <Save class="h-4 w-4 inline mr-1" />保存流水线
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Execution result — improved -->
    <Teleport to="body">
      <div v-if="showExecResult" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30" @click.self="showExecResult = false">
        <div class="w-full max-w-2xl card card-raised p-0 max-h-[85vh] overflow-hidden flex flex-col">
          <div class="flex items-center justify-between px-6 py-4 border-b border-divider">
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <h3 class="text-lg font-semibold">运行结果</h3>
            </div>
            <button class="rounded-full p-1.5 text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800" @click="showExecResult = false"><X class="h-4 w-4" /></button>
          </div>

          <div class="flex-1 overflow-y-auto px-6 py-4 space-y-3">
            <div v-if="executing" class="flex flex-col items-center py-12 text-hint">
              <div class="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin mb-3" />
              <p class="text-sm">正在执行流水线...</p>
            </div>

            <template v-else-if="execResult">
              <div v-for="(step, i) in execResult.steps" :key="i" class="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div class="flex items-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
                  <span class="flex items-center justify-center w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 text-[10px] font-bold">{{ i + 1 }}</span>
                  <span class="text-sm font-medium text-body">{{ step.module_name }}</span>
                  <span class="text-[10px] text-green-500 ml-auto">✓ 完成</span>
                </div>
                <pre class="p-4 text-xs font-mono text-green-400 bg-gray-900 dark:bg-gray-950 overflow-auto max-h-40">{{ step.content }}</pre>
              </div>

              <div class="rounded-xl border-2 border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 overflow-hidden">
                <div class="px-4 py-2.5 bg-green-100/50 dark:bg-green-900/30 border-b border-green-200 dark:border-green-800">
                  <span class="text-sm font-semibold text-green-700 dark:text-green-400">🏁 最终输出</span>
                </div>
                <pre class="p-4 text-xs font-mono text-green-400 bg-gray-900 dark:bg-gray-950 overflow-auto max-h-48">{{ execResult.finalOutput }}</pre>
              </div>
            </template>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
