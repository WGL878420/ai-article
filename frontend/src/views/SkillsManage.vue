<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { Puzzle, Plus, Trash2 } from 'lucide-vue-next'

interface Skill {
  id: number
  name: string
  description: string
  category: string
  prompt_augment: string
  icon: string
  source_url: string | null
  is_active: boolean
}

const skills = ref<Skill[]>([])
const loading = ref(true)
const showForm = ref(false)
const editing = ref<Skill | null>(null)
const form = ref({ name: '', description: '', category: '写作增强', prompt_augment: '', icon: '🛠️', is_active: true })

const grouped = computed(() => {
  const map: Record<string, Skill[]> = {}
  for (const s of skills.value) {
    if (!map[s.category]) map[s.category] = []
    map[s.category].push(s)
  }
  return Object.entries(map)
})

onMounted(async () => {
  await fetchSkills()
  loading.value = false
})

async function fetchSkills() {
  try {
    const res = await axios.get('/api/skills')
    skills.value = res.data.data || []
  } catch { /* offline */ }
}

function openNew() {
  editing.value = null
  form.value = { name: '', description: '', category: '写作增强', prompt_augment: '', icon: '🛠️', is_active: true }
  showForm.value = true
}

function openEdit(s: Skill) {
  editing.value = s
  form.value = { name: s.name, description: s.description, category: s.category, prompt_augment: s.prompt_augment, icon: s.icon, is_active: s.is_active }
  showForm.value = true
}

async function save() {
  try {
    if (editing.value?.id) {
      await axios.put(`/api/skills/${editing.value.id}`, form.value)
    } else {
      await axios.post('/api/skills', form.value)
    }
    showForm.value = false
    await fetchSkills()
  } catch (e: any) {
    alert(`保存失败：${e?.response?.data?.message || e?.message || '未知错误'}`)
  }
}

async function toggleActive(s: Skill) {
  try {
    await axios.put(`/api/skills/${s.id}/toggle`)
    await fetchSkills()
  } catch {}
}

async function remove(s: Skill) {
  if (!confirm('确定删除此技能？')) return
  try {
    await axios.delete(`/api/skills/${s.id}`)
    skills.value = skills.value.filter(x => x.id !== s.id)
  } catch {}
}
</script>

<template>
  <div class="w-full space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Puzzle class="h-6 w-6 text-primary-500" />
        <h1 class="font-display text-2xl font-bold text-title">写作技能</h1>
        <span class="text-sm text-hint">({{ skills.length }} 个)</span>
      </div>
      <button class="btn btn-primary" @click="openNew">
        <Plus class="h-4 w-4" /> 新增技能
      </button>
    </div>
    <p class="text-sm text-hint -mt-4">激活的技能会在 AI 写作时自动注入到系统提示中，改善文章质量和风格</p>

    <div v-if="loading" class="space-y-4">
      <div v-for="i in 4" :key="i" class="skeleton h-20 rounded-xl" />
    </div>

    <div v-else v-for="[cat, items] in grouped" :key="cat" class="space-y-3">
      <h3 class="text-sm font-semibold text-hint tracking-wider uppercase">{{ cat }}</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="s in items" :key="s.id"
          class="card p-4 relative overflow-hidden cursor-pointer transition-all"
          :class="s.is_active ? 'ring-1 ring-primary-200 dark:ring-primary-800 border-primary-200 dark:border-primary-800' : 'opacity-60'"
          style="background: linear-gradient(135deg, var(--cp-50, #EFF6FF) 0%, var(--cp-100, #DBEAFE) 15%, var(--cv-card, #fff) 50%, var(--cv-card, #fff) 100%)"
        >
          <div class="flex items-start justify-between mb-2">
            <div class="flex items-center gap-2">
              <span class="text-xl">{{ s.icon }}</span>
              <div>
                <h4 class="text-sm font-semibold text-title">{{ s.name }}</h4>
                <p class="text-xs text-hint mt-0.5 line-clamp-2">{{ s.description }}</p>
              </div>
            </div>
            <button
              class="flex-shrink-0 relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
              :class="s.is_active ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'"
              @click.stop="toggleActive(s)"
            >
              <span class="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm" :class="s.is_active ? 'translate-x-[18px]' : 'translate-x-[3px]'" />
            </button>
          </div>
          <div class="flex gap-2 opacity-0 hover:opacity-100 transition-opacity">
            <button class="rounded px-2 py-1 text-xs text-primary-600 hover:bg-primary-50" @click.stop="openEdit(s)">编辑</button>
            <button class="rounded px-2 py-1 text-xs text-red-500 hover:bg-red-50" @click.stop="remove(s)">删除</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!loading && !skills.length" class="flex flex-col items-center py-16 text-hint">
      <Puzzle class="mb-3 h-10 w-10 text-gray-300" />
      <p class="text-sm">暂无写作技能，点击"新增技能"添加</p>
    </div>

    <!-- Form dialog -->
    <Teleport to="body">
      <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30" @click.self="showForm = false">
        <div class="w-full max-w-lg card card-raised p-6 max-h-[80vh] overflow-y-auto">
          <h3 class="mb-4 text-lg font-semibold">{{ editing?.id ? '编辑技能' : '新增技能' }}</h3>
          <div class="space-y-3">
            <div><label class="block text-sm text-body mb-1">名称</label><input v-model="form.name" class="input" /></div>
            <div><label class="block text-sm text-body mb-1">图标</label><input v-model="form.icon" class="input" placeholder="🛠️" /></div>
            <div><label class="block text-sm text-body mb-1">分类</label><input v-model="form.category" class="input" /></div>
            <div><label class="block text-sm text-body mb-1">描述</label><input v-model="form.description" class="input" /></div>
            <div><label class="block text-sm text-body mb-1">Prompt 增强</label><textarea v-model="form.prompt_augment" class="w-full rounded-lg border px-3 py-2 text-sm font-mono focus:border-primary-500 outline-none" rows="5" placeholder="输入注入到系统提示的内容..." /></div>
          </div>
          <div class="mt-4 flex justify-end gap-2">
            <button class="btn btn-secondary" @click="showForm = false">取消</button>
            <button class="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-500" @click="save">保存</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
