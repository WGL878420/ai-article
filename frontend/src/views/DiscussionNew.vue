<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import { ArrowLeft, Plus, Save, X } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()

interface Role { type: string; label: string; icon: string; description: string; isSynthesizer: boolean }

const roles = ref<Role[]>([])
const models = ref<any[]>([])
const templates = ref<any[]>([])

const title = ref('')
const topic = ref('')
const constraints = ref('')
const maxRounds = ref(3)
const stopByConsensus = ref(false)
const outputTemplate = ref('free')
const outputTemplates = ref<{ type: string; label: string; icon: string; description: string }[]>([])

interface ParticipantForm {
  model_id: number | null
  role_type: string
  role_label: string
  system_prompt: string
  is_synthesizer: boolean
}

const participants = ref<ParticipantForm[]>([
  { model_id: null, role_type: 'cto', role_label: 'CTO', system_prompt: '', is_synthesizer: false },
  { model_id: null, role_type: 'frontend_engineer', role_label: '前端工程师', system_prompt: '', is_synthesizer: false },
  { model_id: null, role_type: 'backend_engineer', role_label: '后端工程师', system_prompt: '', is_synthesizer: false },
  { model_id: null, role_type: 'synthesizer', role_label: '总结者', system_prompt: '', is_synthesizer: true },
])

const starting = ref(false)
const error = ref('')

onMounted(async () => {
  try {
    const [rolesRes, modelsRes, templatesRes, outputRes] = await Promise.all([
      axios.get('/api/discussion/roles'),
      axios.get('/api/models'),
      axios.get('/api/discussion/templates'),
      axios.get('/api/discussion/templates/output'),
    ])
    roles.value = rolesRes.data.data || []
    models.value = (modelsRes.data.data || []).filter((m: any) => m.status === 'enabled')
    templates.value = templatesRes.data.data || []
    outputTemplates.value = outputRes.data.data || []

    if (models.value.length > 0) {
      for (const p of participants.value) {
        if (!p.model_id) p.model_id = models.value[0].id
      }
    }

    const templateId = route.query.template
    if (templateId) {
      const tpl = templates.value.find((t: any) => t.id === Number(templateId))
      if (tpl?.participants?.length) {
        participants.value = tpl.participants.map((p: any) => ({
          model_id: p.model_id,
          role_type: p.role_type,
          role_label: p.role_label,
          system_prompt: p.system_prompt || '',
          is_synthesizer: p.is_synthesizer,
        }))
      }
    }
  } catch (e: any) {
    console.error('讨论页加载失败', e)
    error.value = '页面加载失败: ' + (e.response?.data?.message || e.message || '未知错误')
  }
})

function addParticipant() {
  participants.value.push({
    model_id: models.value[0]?.id || null,
    role_type: 'critic',
    role_label: '',
    system_prompt: '',
    is_synthesizer: false,
  })
}

function removeParticipant(index: number) {
  participants.value.splice(index, 1)
}

function onRoleChange(index: number) {
  const roleType = participants.value[index].role_type
  const role = roles.value.find(r => r.type === roleType)
  if (role) {
    participants.value[index].role_label = role.label
    participants.value[index].is_synthesizer = role.isSynthesizer
  }
}

async function start() {
  console.log('[DiscussionNew] start() called, title:', title.value, 'topic:', topic.value, 'models:', models.value.length)
  error.value = ''
  if (!title.value || !topic.value) {
    error.value = '请填写标题和话题'
    return
  }
  // Validate participants
  if (models.value.length === 0) {
    error.value = '没有可用的 AI 模型，请先在模型管理中配置并启用模型'
    return
  }
  for (const p of participants.value) {
    if (!p.model_id) { error.value = '请为每个角色选择模型'; return }
    if (!p.role_label) { error.value = '请为每个角色填写名称'; return }
  }

  // Save as template if requested
  const saveTemplate = (document.getElementById('save-template') as HTMLInputElement)?.checked
  if (saveTemplate) {
    const templateName = prompt('模板名称：', title.value)
    if (templateName) {
      await axios.post('/api/discussion/templates', {
        name: templateName,
        participants: participants.value.map((p, i) => ({
          model_id: p.model_id,
          role_type: p.role_type,
          role_label: p.role_label,
          system_prompt: p.system_prompt || null,
          sort_order: i,
          is_synthesizer: p.is_synthesizer,
        })),
      })
    }
  }

  router.push({
    name: 'discussion-start',
    query: {
      title: title.value,
      topic: topic.value,
      constraints: constraints.value,
      max_rounds: maxRounds.value,
      stop_by_consensus: stopByConsensus.value ? '1' : '0',
      participants: JSON.stringify(participants.value.map((p, i) => ({
        model_id: p.model_id,
        role_type: p.role_type,
        role_label: p.role_label,
        system_prompt: p.system_prompt || null,
        sort_order: i,
        is_synthesizer: p.is_synthesizer,
      }))),
      output_template: outputTemplate.value,
    },
  })
}
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <div class="flex items-center gap-3 mb-6">
      <button class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-hint" @click="router.back()">
        <ArrowLeft class="h-5 w-5" />
      </button>
      <h1 class="text-xl font-bold text-title">新建讨论</h1>
    </div>

    <!-- Template selector -->
    <div v-if="templates.length" class="mb-4 flex items-center gap-2 flex-wrap">
      <span class="text-xs text-hint">从模板创建：</span>
      <button
        v-for="tpl in templates"
        :key="tpl.id"
        class="px-2.5 py-1 rounded-full text-xs border border-divider text-body hover:border-primary-300 transition-colors"
        @click="router.push({ name: 'discussion-new', query: { template: tpl.id } })"
      >
        {{ tpl.name }}
      </button>
    </div>

    <!-- Topic -->
    <div class="rounded-xl border border-divider bg-card p-4 mb-4">
      <h3 class="text-sm font-semibold text-title mb-3">话题设置</h3>
      <div class="space-y-3">
        <input v-model="title" class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30" placeholder="讨论标题" />
        <textarea v-model="topic" rows="4" class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30 resize-none" placeholder="讨论话题/需求描述" />
        <input v-model="constraints" class="w-full px-3 py-2 rounded-lg border border-divider bg-card text-sm placeholder:text-hint focus:outline-none focus:ring-2 focus:ring-primary-500/30" placeholder="讨论约束（可选）" />
      </div>
    </div>

    <!-- Participants -->
    <div class="rounded-xl border border-divider bg-card p-4 mb-4">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-semibold text-title">参与 AI</h3>
        <button class="text-xs text-primary-600 hover:underline flex items-center gap-1" @click="addParticipant">
          <Plus class="h-3 w-3" /> 添加 AI
        </button>
      </div>
      <div class="space-y-3">
        <div
          v-for="(p, i) in participants"
          :key="i"
          class="flex items-start gap-2 p-3 rounded-lg border border-divider bg-gray-50/50 dark:bg-gray-800/30"
        >
          <div class="flex-1 grid grid-cols-2 gap-2">
            <select v-model="p.role_type" class="px-2 py-1.5 rounded border border-divider bg-card text-xs focus:outline-none focus:ring-1 focus:ring-primary-500/30" @change="onRoleChange(i)">
              <option v-for="r in roles" :key="r.type" :value="r.type">{{ r.icon }} {{ r.label }}</option>
              <option value="custom">自定义</option>
            </select>
            <select v-model="p.model_id" class="px-2 py-1.5 rounded border border-divider bg-card text-xs focus:outline-none focus:ring-1 focus:ring-primary-500/30">
              <option v-for="m in models" :key="m.id" :value="m.id">{{ m.name }}</option>
            </select>
            <input v-model="p.role_label" class="px-2 py-1.5 rounded border border-divider bg-card text-xs focus:outline-none focus:ring-1 focus:ring-primary-500/30" placeholder="角色名称" />
            <input v-model="p.system_prompt" class="px-2 py-1.5 rounded border border-divider bg-card text-xs focus:outline-none focus:ring-1 focus:ring-primary-500/30" placeholder="自定义提示词（可选）" />
          </div>
          <button class="p-1 text-hint hover:text-red-500 flex-shrink-0" @click="removeParticipant(i)">
            <X class="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>

    <div class="rounded-xl border border-divider bg-card p-4 mb-4">
      <h3 class="text-sm font-semibold text-title mb-3">输出类型</h3>
      <div class="grid grid-cols-2 gap-2">
        <label
          v-for="tpl in outputTemplates"
          :key="tpl.type"
          class="flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors"
          :class="outputTemplate === tpl.type ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/10' : 'border-divider hover:border-gray-300'"
        >
          <input v-model="outputTemplate" type="radio" :value="tpl.type" class="mt-0.5" />
          <div>
            <div class="text-xs font-medium text-body">{{ tpl.icon }} {{ tpl.label }}</div>
            <div class="text-[10px] text-hint mt-0.5">{{ tpl.description }}</div>
          </div>
        </label>
      </div>
    </div>

    <!-- Options -->
    <div class="rounded-xl border border-divider bg-card p-4 mb-4">
      <h3 class="text-sm font-semibold text-title mb-3">停止条件</h3>
      <div class="flex items-center gap-6">
        <label class="flex items-center gap-2 text-xs text-body">
          最大轮次:
          <input v-model.number="maxRounds" type="number" min="1" max="10" class="w-14 px-2 py-1 rounded border border-divider bg-card text-center text-xs" />
        </label>
        <label class="flex items-center gap-2 text-xs text-body">
          <input v-model="stopByConsensus" type="checkbox" class="rounded" />
          达成共识后自动停止
        </label>
      </div>
    </div>

    <div v-if="error" class="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg mb-4">{{ error }}</div>

    <div class="flex items-center gap-3">
      <button
        class="flex-1 py-2.5 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors"
        :disabled="starting"
        @click="start"
      >
        {{ starting ? '创建中...' : '开始讨论' }}
      </button>
      <label class="flex items-center gap-1.5 text-xs text-hint cursor-pointer select-none">
        <input id="save-template" type="checkbox" class="rounded" />
        <Save class="h-3.5 w-3.5" />
        保存为模板
      </label>
    </div>
  </div>
</template>
