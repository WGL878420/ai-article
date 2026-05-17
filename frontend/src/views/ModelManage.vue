<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { Cpu, Plus, Trash2, Pencil, Bot, Sparkles, Brain, Zap, Loader2, Image, Palette, Music, PenTool } from 'lucide-vue-next'
import type { TextModel, ImageModel, CreativeModel } from '../types'

const models = ref<TextModel[]>([])
const loading = ref(true)
const showForm = ref(false)
const editing = ref<TextModel | null>(null)
const form = ref({ name: '', provider: 'openai', model_name: '', base_url: '', api_key: '', price_per_1m_input: 0, price_per_1m_output: 0 })

const testingId = ref<number | null>(null)
const testResults = ref<Record<number, { ok: boolean; message: string }>>({})

// --- Image models ---
const imageModels = ref<ImageModel[]>([])
const imageLoading = ref(true)
const showImageForm = ref(false)
const editingImage = ref<ImageModel | null>(null)
const imageForm = ref({ name: '', provider: 'minimax' as string, model_name: '', base_url: '', api_key: '', default_size: '1024x1024', price_per_image: 0 })
const testingImageId = ref<number | null>(null)
const imageTestResults = ref<Record<number, { ok: boolean; message: string; preview_url?: string }>>({})

// --- Creative models (lyrics / music) ---
const creativeModels = ref<CreativeModel[]>([])
const creativeLoading = ref(true)
const showCreativeForm = ref(false)
const editingCreative = ref<CreativeModel | null>(null)
const creativeForm = ref({ name: '', provider: 'minimax', model_type: 'lyrics' as 'lyrics' | 'music', model_name: '', base_url: '', api_key: '', lyrics_mode: 'write_full_song', audio_sample_rate: 44100, audio_bitrate: 256000, audio_format: 'mp3' })
const testingCreativeId = ref<number | null>(null)
const creativeTestResults = ref<Record<number, { ok: boolean; message: string }>>({})

const creativePresets = [
  { name: 'MiniMax 歌词', model_type: 'lyrics' as const, model_name: '', icon: PenTool, color: 'bg-rose-50 border-rose-200 hover:border-rose-400' },
  { name: 'MiniMax 音乐', model_type: 'music' as const, model_name: 'music-2.6', icon: Music, color: 'bg-cyan-50 border-cyan-200 hover:border-cyan-400' },
]

const imagePresets = [
  { name: 'MiniMax', provider: 'minimax', model_name: 'image-01', icon: Image, color: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400' },
  { name: 'DALL-E 3', provider: 'openai', model_name: 'dall-e-3', icon: Palette, color: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400' },
  { name: 'Stable Diffusion', provider: 'stability', model_name: 'stable-image', icon: Image, color: 'bg-purple-50 border-purple-200 hover:border-purple-400' },
]

// --- Text model presets ---
const presets = [
  { name: 'Claude Sonnet', provider: 'anthropic', model_name: 'claude-sonnet-4-6', icon: Brain, color: 'bg-amber-50 border-amber-200 hover:border-amber-400' },
  { name: 'Claude Opus', provider: 'anthropic', model_name: 'claude-opus-4-7', icon: Sparkles, color: 'bg-purple-50 border-purple-200 hover:border-purple-400' },
  { name: 'GPT-4o', provider: 'openai', model_name: 'gpt-4o', icon: Cpu, color: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400' },
  { name: 'DeepSeek V3', provider: 'custom', model_name: 'deepseek-chat', icon: Bot, color: 'bg-blue-50 border-blue-200 hover:border-blue-400' },
]

onMounted(async () => {
  await Promise.all([fetchModels(), fetchImageModels(), fetchCreativeModels()])
  loading.value = false
  imageLoading.value = false
  creativeLoading.value = false
})

async function fetchModels() {
  try {
    const res = await axios.get('/api/models')
    models.value = res.data.data
  } catch { /* offline */ }
}

function openNew() {
  editing.value = null
  form.value = { name: '', provider: 'openai', model_name: '', base_url: '', api_key: '', price_per_1m_input: 0, price_per_1m_output: 0 }
  showForm.value = true
}

function quickAdd(preset: typeof presets[0]) {
  form.value = {
    name: preset.name,
    provider: preset.provider,
    model_name: preset.model_name,
    base_url: preset.provider === 'anthropic' ? '' : preset.provider === 'custom' ? 'https://api.deepseek.com/v1' : '',
    api_key: '',
    price_per_1m_input: preset.provider === 'anthropic' ? 3 : preset.provider === 'openai' ? 2.5 : 0.27,
    price_per_1m_output: preset.provider === 'anthropic' ? 15 : preset.provider === 'openai' ? 10 : 1.1,
  }
  showForm.value = true
}

function openEdit(m: TextModel) {
  editing.value = m
  form.value = {
    name: m.name,
    provider: m.provider,
    model_name: m.model_name,
    base_url: m.base_url || '',
    api_key: '',
    price_per_1m_input: m.price_per_1m_input,
    price_per_1m_output: m.price_per_1m_output,
  }
  showForm.value = true
}

const saveError = ref('')

async function save() {
  saveError.value = ''
  try {
    if (editing.value) {
      await axios.put(`/api/models/${editing.value.id}`, form.value)
    } else {
      await axios.post('/api/models', form.value)
    }
    showForm.value = false
    await fetchModels()
  } catch (e: any) {
    saveError.value = e?.response?.data?.message || e.message || '保存失败，请检查后端是否运行'
  }
}

async function remove(m: TextModel) {
  if (!confirm(`确定删除模型 "${m.name}"？`)) return
  try {
    await axios.delete(`/api/models/${m.id}`)
    models.value = models.value.filter(x => x.id !== m.id)
    delete testResults.value[m.id]
  } catch { /* offline */ }
}

async function testModel(m: TextModel) {
  testingId.value = m.id
  delete testResults.value[m.id]
  try {
    const res = await axios.post(`/api/models/${m.id}/test`)
    testResults.value[m.id] = { ok: res.data.data.success, message: res.data.data.message }
  } catch (e: any) {
    testResults.value[m.id] = { ok: false, message: e?.response?.data?.message || e.message || '测试失败' }
  } finally {
    testingId.value = null
  }
}

// --- Image model functions ---

async function fetchImageModels() {
  try {
    const res = await axios.get('/api/image-models')
    imageModels.value = res.data.data
  } catch { /* offline */ }
}

function openNewImage() {
  editingImage.value = null
  imageForm.value = { name: '', provider: 'minimax', model_name: '', base_url: '', api_key: '', default_size: '1024x1024', price_per_image: 0 }
  showImageForm.value = true
}

function quickAddImage(preset: typeof imagePresets[0]) {
  imageForm.value = {
    name: preset.name,
    provider: preset.provider,
    model_name: preset.model_name,
    base_url: preset.provider === 'minimax' ? '' : '',
    api_key: '',
    default_size: '1024x1024',
    price_per_image: preset.provider === 'openai' ? 0.04 : preset.provider === 'stability' ? 0.01 : 0.1,
  }
  showImageForm.value = true
}

function openEditImage(m: ImageModel) {
  editingImage.value = m
  imageForm.value = {
    name: m.name,
    provider: m.provider,
    model_name: m.model_name,
    base_url: m.base_url || '',
    api_key: '',
    default_size: m.default_size,
    price_per_image: m.price_per_image,
  }
  showImageForm.value = true
}

const imageSaveError = ref('')

async function saveImage() {
  imageSaveError.value = ''
  try {
    if (editingImage.value) {
      await axios.put(`/api/image-models/${editingImage.value.id}`, imageForm.value)
    } else {
      await axios.post('/api/image-models', imageForm.value)
    }
    showImageForm.value = false
    await fetchImageModels()
  } catch (e: any) {
    imageSaveError.value = e?.response?.data?.message || e.message || '保存失败'
  }
}

async function removeImage(m: ImageModel) {
  if (!confirm(`确定删除图片模型 "${m.name}"？`)) return
  try {
    await axios.delete(`/api/image-models/${m.id}`)
    imageModels.value = imageModels.value.filter(x => x.id !== m.id)
    delete imageTestResults.value[m.id]
  } catch { /* offline */ }
}

async function testImageModel(m: ImageModel) {
  testingImageId.value = m.id
  delete imageTestResults.value[m.id]
  try {
    const res = await axios.post(`/api/image-models/${m.id}/test`)
    imageTestResults.value[m.id] = {
      ok: res.data.data.ok,
      message: res.data.data.message,
      preview_url: res.data.data.preview_url || undefined,
    }
  } catch (e: any) {
    imageTestResults.value[m.id] = { ok: false, message: e?.response?.data?.message || e.message || '测试失败' }
  } finally {
    testingImageId.value = null
  }
}

// --- Creative model functions ---

async function fetchCreativeModels() {
  try {
    const res = await axios.get('/api/creative-models')
    creativeModels.value = res.data.data
  } catch { /* offline */ }
}

function openNewCreative() {
  editingCreative.value = null
  creativeForm.value = { name: '', provider: 'minimax', model_type: 'lyrics', model_name: '', base_url: '', api_key: '', lyrics_mode: 'write_full_song', audio_sample_rate: 44100, audio_bitrate: 256000, audio_format: 'mp3' }
  showCreativeForm.value = true
}

function quickAddCreative(preset: typeof creativePresets[0]) {
  creativeForm.value = {
    name: preset.name,
    provider: 'minimax',
    model_type: preset.model_type,
    model_name: preset.model_name,
    base_url: '',
    api_key: '',
    lyrics_mode: 'write_full_song',
    audio_sample_rate: 44100,
    audio_bitrate: 256000,
    audio_format: 'mp3',
  }
  showCreativeForm.value = true
}

function openEditCreative(m: CreativeModel) {
  editingCreative.value = m
  creativeForm.value = {
    name: m.name,
    provider: m.provider,
    model_type: m.model_type,
    model_name: m.model_name,
    base_url: m.base_url || '',
    api_key: '',
    lyrics_mode: m.lyrics_mode || 'write_full_song',
    audio_sample_rate: m.audio_sample_rate || 44100,
    audio_bitrate: m.audio_bitrate || 256000,
    audio_format: m.audio_format || 'mp3',
  }
  showCreativeForm.value = true
}

const creativeSaveError = ref('')

async function saveCreative() {
  creativeSaveError.value = ''
  try {
    if (editingCreative.value) {
      await axios.put(`/api/creative-models/${editingCreative.value.id}`, creativeForm.value)
    } else {
      await axios.post('/api/creative-models', creativeForm.value)
    }
    showCreativeForm.value = false
    await fetchCreativeModels()
  } catch (e: any) {
    creativeSaveError.value = e?.response?.data?.message || e.message || '保存失败'
  }
}

async function removeCreative(m: CreativeModel) {
  if (!confirm(`确定删除模型 "${m.name}"？`)) return
  try {
    await axios.delete(`/api/creative-models/${m.id}`)
    creativeModels.value = creativeModels.value.filter(x => x.id !== m.id)
    delete creativeTestResults.value[m.id]
  } catch { /* offline */ }
}

async function testCreativeModel(m: CreativeModel) {
  testingCreativeId.value = m.id
  delete creativeTestResults.value[m.id]
  try {
    const res = await axios.post(`/api/creative-models/${m.id}/test`)
    creativeTestResults.value[m.id] = { ok: res.data.data.ok, message: res.data.data.message }
  } catch (e: any) {
    creativeTestResults.value[m.id] = { ok: false, message: e?.response?.data?.message || e.message || '测试失败' }
  } finally {
    testingCreativeId.value = null
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-2">
      <Cpu class="h-6 w-6 text-primary-500" />
      <h1 class="font-display text-2xl font-bold text-title">模型管理</h1>
    </div>

    <!-- Quick add presets -->
    <div v-if="!models.length && !loading">
      <p class="mb-3 text-sm text-hint">快速添加常用模型：</p>
      <div class="grid grid-cols-4 gap-3">
        <button
          v-for="p in presets"
          :key="p.name"
          class="flex flex-col items-center gap-2 rounded-xl border p-5 text-center transition-all hover:shadow-md hover:-translate-y-0.5"
          :class="p.color"
          @click="quickAdd(p)"
        >
          <component :is="p.icon" class="h-8 w-8 text-body" />
          <div>
            <p class="text-sm font-semibold text-title">{{ p.name }}</p>
            <p class="text-xs text-hint mt-0.5">{{ p.provider === 'anthropic' ? 'Anthropic' : p.provider === 'openai' ? 'OpenAI' : '自定义 API' }}</p>
          </div>
        </button>
      </div>
    </div>

    <!-- Text Models table -->
    <div class="card border border-divider p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-display text-base font-semibold text-title">文本模型</h2>
        <button class="btn btn-primary text-xs px-3 py-1.5" @click="openNew">
          <Plus class="h-3.5 w-3.5" />新增模型
        </button>
      </div>
      <div v-if="loading" class="animate-pulse space-y-3">
        <div v-for="i in 3" :key="i" class="h-12 skeleton" />
      </div>
      <table v-else class="w-full text-sm">
        <thead>
          <tr class="border-b text-left text-hint">
            <th class="pb-3 font-medium">名称</th>
            <th class="pb-3 font-medium">提供商</th>
            <th class="pb-3 font-medium">模型名</th>
            <th class="pb-3 font-medium">输入价格</th>
            <th class="pb-3 font-medium">输出价格</th>
            <th class="pb-3 font-medium">状态</th>
            <th class="pb-3 font-medium text-right">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in models" :key="m.id" class="border-b border-gray-50 hover:bg-canvas/50 transition-colors">
            <td class="py-3 font-medium text-title">{{ m.name }}</td>
            <td class="py-3">
              <span class="tag"
                    :class="m.provider === 'anthropic' ? 'bg-amber-100 text-amber-800' : m.provider === 'openai' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 dark:bg-gray-800 text-body'">
                {{ m.provider === 'anthropic' ? 'Anthropic' : m.provider === 'openai' ? 'OpenAI' : m.provider }}
              </span>
            </td>
            <td class="py-3 font-mono text-xs text-body">{{ m.model_name }}</td>
            <td class="py-3 text-body">${{ m.price_per_1m_input }}/M</td>
            <td class="py-3 text-body">${{ m.price_per_1m_output }}/M</td>
            <td class="py-3">
              <span class="tag"
                    :class="m.status === 'enabled' ? 'bg-green-100 text-green-700' : 'bg-gray-100 dark:bg-gray-800 text-hint'">
                <span class="h-1.5 w-1.5 rounded-full" :class="m.status === 'enabled' ? 'bg-green-500' : 'bg-gray-400'" />
                {{ m.status === 'enabled' ? '启用' : '禁用' }}
              </span>
            </td>
            <td class="py-3 text-right">
              <div class="flex items-center justify-end gap-0.5">
                <button
                  class="rounded-lg p-1.5 transition-colors"
                  :class="testResults[m.id]?.ok === true ? 'text-green-600 bg-green-50' : testResults[m.id]?.ok === false ? 'text-red-600 bg-red-50' : 'text-hint hover:text-amber-600 hover:bg-amber-50'"
                  :title="testResults[m.id] ? testResults[m.id].message : '测试连接'"
                  :disabled="testingId === m.id"
                  @click="testModel(m)"
                >
                  <Loader2 v-if="testingId === m.id" class="h-3.5 w-3.5 animate-spin" />
                  <Zap v-else class="h-3.5 w-3.5" />
                </button>
                <button class="rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors" title="编辑" @click="openEdit(m)"><Pencil class="h-3.5 w-3.5" /></button>
                <button class="rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors" title="删除" @click="remove(m)"><Trash2 class="h-3.5 w-3.5" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="!models.length">
            <td colspan="7" class="py-16 text-center">
              <Cpu class="mx-auto mb-3 h-10 w-10 text-gray-200" />
              <p class="text-sm text-hint">暂无模型，请通过上方「快速添加」或「新增模型」添加</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Image Models table -->
    <div class="card border border-divider p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-display text-base font-semibold text-title">图片模型</h2>
        <button class="inline-flex items-center gap-1 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-500 active:scale-[0.98] transition-all" @click="openNewImage">
          <Plus class="h-3.5 w-3.5" />新增模型
        </button>
      </div>

      <!-- Quick add image presets -->
      <div v-if="!imageModels.length && !imageLoading">
        <p class="mb-3 text-sm text-hint">快速添加常用图片模型：</p>
        <div class="grid grid-cols-3 gap-3">
          <button
            v-for="p in imagePresets"
            :key="p.name"
            class="flex flex-col items-center gap-2 rounded-xl border p-5 text-center transition-all hover:shadow-md hover:-translate-y-0.5"
            :class="p.color"
            @click="quickAddImage(p)"
          >
            <component :is="p.icon" class="h-8 w-8 text-body" />
            <div>
              <p class="text-sm font-semibold text-title">{{ p.name }}</p>
              <p class="text-xs text-hint mt-0.5">{{ p.provider === 'minimax' ? 'MiniMax API' : p.provider === 'openai' ? 'DALL-E API' : 'Stability AI' }}</p>
            </div>
          </button>
        </div>
      </div>

      <div v-if="imageLoading" class="animate-pulse space-y-3">
        <div v-for="i in 3" :key="i" class="h-12 skeleton" />
      </div>
      <table v-else class="w-full text-sm">
        <thead>
          <tr class="border-b text-left text-hint">
            <th class="pb-3 font-medium">名称</th>
            <th class="pb-3 font-medium">提供商</th>
            <th class="pb-3 font-medium">模型名</th>
            <th class="pb-3 font-medium">默认尺寸</th>
            <th class="pb-3 font-medium">价格/张</th>
            <th class="pb-3 font-medium">状态</th>
            <th class="pb-3 font-medium text-right">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in imageModels" :key="m.id" class="border-b border-gray-50 hover:bg-canvas/50 transition-colors">
            <td class="py-3 font-medium text-title">{{ m.name }}</td>
            <td class="py-3">
              <span class="tag"
                    :class="m.provider === 'minimax' ? 'bg-indigo-100 text-indigo-800' : m.provider === 'openai' ? 'bg-emerald-100 text-emerald-800' : m.provider === 'stability' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 dark:bg-gray-800 text-body'">
                {{ m.provider === 'minimax' ? 'MiniMax' : m.provider === 'openai' ? 'DALL-E' : m.provider === 'stability' ? 'Stability' : m.provider }}
              </span>
            </td>
            <td class="py-3 font-mono text-xs text-body">{{ m.model_name }}</td>
            <td class="py-3 text-body">{{ m.default_size }}</td>
            <td class="py-3 text-body">${{ m.price_per_image }}</td>
            <td class="py-3">
              <span class="tag"
                    :class="m.status === 'enabled' ? 'bg-green-100 text-green-700' : 'bg-gray-100 dark:bg-gray-800 text-hint'">
                <span class="h-1.5 w-1.5 rounded-full" :class="m.status === 'enabled' ? 'bg-green-500' : 'bg-gray-400'" />
                {{ m.status === 'enabled' ? '启用' : '禁用' }}
              </span>
            </td>
            <td class="py-3 text-right">
              <div class="flex items-center justify-end gap-0.5">
                <button
                  class="rounded-lg p-1.5 transition-colors"
                  :class="imageTestResults[m.id]?.ok === true ? 'text-green-600 bg-green-50' : imageTestResults[m.id]?.ok === false ? 'text-red-600 bg-red-50' : 'text-hint hover:text-amber-600 hover:bg-amber-50'"
                  :title="imageTestResults[m.id] ? imageTestResults[m.id].message : '测试连接'"
                  :disabled="testingImageId === m.id"
                  @click="testImageModel(m)"
                >
                  <Loader2 v-if="testingImageId === m.id" class="h-3.5 w-3.5 animate-spin" />
                  <Zap v-else class="h-3.5 w-3.5" />
                </button>
                <button class="rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors" title="编辑" @click="openEditImage(m)"><Pencil class="h-3.5 w-3.5" /></button>
                <button class="rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors" title="删除" @click="removeImage(m)"><Trash2 class="h-3.5 w-3.5" /></button>
              </div>
              <div v-if="imageTestResults[m.id]?.ok && imageTestResults[m.id]?.preview_url" class="mt-1">
                <a :href="imageTestResults[m.id].preview_url" target="_blank" class="text-xs text-purple-500 hover:underline">查看测试图片</a>
              </div>
            </td>
          </tr>
          <tr v-if="!imageModels.length">
            <td colspan="7" class="py-16 text-center">
              <Image class="mx-auto mb-3 h-10 w-10 text-gray-200" />
              <p class="text-sm text-hint">暂无图片模型，请通过上方「快速添加」或「新增图片模型」添加</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add/Edit text model dialog -->
    <Teleport to="body">
      <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" @click.self="showForm = false">
        <div class="w-full max-w-lg card card-raised p-6 max-h-[85vh] overflow-y-auto">
          <h3 class="mb-5 text-lg font-semibold text-title">{{ editing ? '编辑模型' : '新增模型' }}</h3>
          <div class="space-y-4">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">名称</label>
              <input v-model="form.name" class="input" placeholder="如: Claude Sonnet 4.6" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">提供商</label>
              <select v-model="form.provider" class="input">
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="custom">自定义 (兼容 OpenAI API)</option>
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">模型名</label>
              <input v-model="form.model_name" class="input" :placeholder="form.provider === 'anthropic' ? '如: claude-sonnet-4-6' : '如: gpt-4o'" />
              <p v-if="form.provider === 'anthropic'" class="mt-1 text-xs text-amber-600">Claude 模型名示例: claude-sonnet-4-6, claude-opus-4-7, claude-haiku-4-5</p>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">API Base URL <span class="text-hint font-normal">(可选)</span></label>
              <input v-model="form.base_url" class="input" :placeholder="form.provider === 'anthropic' ? '留空使用默认 Anthropic API' : '留空使用默认 OpenAI API'" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">API Key</label>
              <input v-model="form.api_key" type="password" class="input" :placeholder="form.provider === 'anthropic' ? 'sk-ant-...' : 'sk-...'" />
            </div>
          </div>
          <div v-if="saveError" class="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{{ saveError }}</div>
          <div class="mt-5 flex justify-end gap-2">
            <button class="btn btn-secondary" @click="showForm = false">取消</button>
            <button class="btn btn-primary" @click="save">保存模型</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Add/Edit image model dialog -->
    <Teleport to="body">
      <div v-if="showImageForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" @click.self="showImageForm = false">
        <div class="w-full max-w-lg card card-raised p-6 max-h-[85vh] overflow-y-auto">
          <h3 class="mb-5 text-lg font-semibold text-title">{{ editingImage ? '编辑图片模型' : '新增图片模型' }}</h3>
          <div class="space-y-4">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">名称</label>
              <input v-model="imageForm.name" class="input" placeholder="如: MiniMax 图片" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">提供商</label>
              <select v-model="imageForm.provider" class="input">
                <option value="minimax">MiniMax</option>
                <option value="openai">OpenAI (DALL-E)</option>
                <option value="stability">Stability AI</option>
                <option value="custom">自定义 (兼容 OpenAI API)</option>
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">模型名</label>
              <input v-model="imageForm.model_name" class="input" :placeholder="imageForm.provider === 'minimax' ? '如: image-01' : imageForm.provider === 'openai' ? '如: dall-e-3' : '如: stable-image'" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">API Base URL <span class="text-hint font-normal">(可选)</span></label>
              <input v-model="imageForm.base_url" class="input" placeholder="留空使用默认 API 地址" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">API Key</label>
              <input v-model="imageForm.api_key" type="password" class="input" placeholder="输入 API Key" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-body">默认尺寸</label>
                <select v-model="imageForm.default_size" class="input">
                  <option value="1024x1024">1024x1024 (1:1)</option>
                  <option value="1792x1024">1792x1024 (16:9)</option>
                  <option value="1024x1792">1024x1792 (9:16)</option>
                  <option value="512x512">512x512 (1:1)</option>
                  <option value="256x256">256x256 (1:1)</option>
                </select>
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-body">价格/张 ($)</label>
                <input v-model.number="imageForm.price_per_image" type="number" step="0.01" min="0" class="input" placeholder="0.10" />
              </div>
            </div>
          </div>
          <div v-if="imageSaveError" class="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{{ imageSaveError }}</div>
          <div class="mt-5 flex justify-end gap-2">
            <button class="btn btn-secondary" @click="showImageForm = false">取消</button>
            <button class="rounded-lg bg-purple-600 px-5 py-2 text-sm font-medium text-white hover:bg-purple-500 active:scale-[0.98] transition-all" @click="saveImage">保存图片模型</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Creative Models (lyrics / music) table -->
    <div class="card border border-divider p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-display text-base font-semibold text-title">创意生成模型</h2>
        <button class="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500 active:scale-[0.98] transition-all" @click="openNewCreative">
          <Plus class="h-3.5 w-3.5" />新增模型
        </button>
      </div>

      <!-- Quick add creative presets -->
      <div v-if="!creativeModels.length && !creativeLoading">
        <p class="mb-3 text-sm text-hint">快速添加常用创意模型：</p>
        <div class="grid grid-cols-2 gap-3">
          <button
            v-for="p in creativePresets"
            :key="p.name"
            class="flex flex-col items-center gap-2 rounded-xl border p-5 text-center transition-all hover:shadow-md hover:-translate-y-0.5"
            :class="p.color"
            @click="quickAddCreative(p)"
          >
            <component :is="p.icon" class="h-8 w-8 text-body" />
            <div>
              <p class="text-sm font-semibold text-title">{{ p.name }}</p>
              <p class="text-xs text-hint mt-0.5">{{ p.model_type === 'lyrics' ? '歌词生成 API' : '音乐生成 API' }}</p>
            </div>
          </button>
        </div>
      </div>

      <div v-if="creativeLoading" class="animate-pulse space-y-3">
        <div v-for="i in 2" :key="i" class="h-12 skeleton" />
      </div>
      <table v-else class="w-full text-sm">
        <thead>
          <tr class="border-b text-left text-hint">
            <th class="pb-3 font-medium">名称</th>
            <th class="pb-3 font-medium">类型</th>
            <th class="pb-3 font-medium">模型名</th>
            <th class="pb-3 font-medium">提供商</th>
            <th class="pb-3 font-medium">状态</th>
            <th class="pb-3 font-medium text-right">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in creativeModels" :key="m.id" class="border-b border-gray-50 hover:bg-canvas/50 transition-colors">
            <td class="py-3 font-medium text-title">{{ m.name }}</td>
            <td class="py-3">
              <span class="tag"
                    :class="m.model_type === 'lyrics' ? 'bg-rose-100 text-rose-800' : 'bg-cyan-100 text-cyan-800'">
                {{ m.model_type === 'lyrics' ? '歌词' : '音乐' }}
              </span>
            </td>
            <td class="py-3 font-mono text-xs text-body">{{ m.model_name || '-' }}</td>
            <td class="py-3">
              <span class="tag bg-violet-100 text-violet-800">
                {{ m.provider === 'minimax' ? 'MiniMax' : m.provider }}
              </span>
            </td>
            <td class="py-3">
              <span class="tag"
                    :class="m.status === 'enabled' ? 'bg-green-100 text-green-700' : 'bg-gray-100 dark:bg-gray-800 text-hint'">
                <span class="h-1.5 w-1.5 rounded-full" :class="m.status === 'enabled' ? 'bg-green-500' : 'bg-gray-400'" />
                {{ m.status === 'enabled' ? '启用' : '禁用' }}
              </span>
            </td>
            <td class="py-3 text-right">
              <div class="flex items-center justify-end gap-0.5">
                <button
                  class="rounded-lg p-1.5 transition-colors"
                  :class="creativeTestResults[m.id]?.ok === true ? 'text-green-600 bg-green-50' : creativeTestResults[m.id]?.ok === false ? 'text-red-600 bg-red-50' : 'text-hint hover:text-amber-600 hover:bg-amber-50'"
                  :title="creativeTestResults[m.id] ? creativeTestResults[m.id].message : '测试连接'"
                  :disabled="testingCreativeId === m.id"
                  @click="testCreativeModel(m)"
                >
                  <Loader2 v-if="testingCreativeId === m.id" class="h-3.5 w-3.5 animate-spin" />
                  <Zap v-else class="h-3.5 w-3.5" />
                </button>
                <button class="rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors" title="编辑" @click="openEditCreative(m)"><Pencil class="h-3.5 w-3.5" /></button>
                <button class="rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors" title="删除" @click="removeCreative(m)"><Trash2 class="h-3.5 w-3.5" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="!creativeModels.length">
            <td colspan="6" class="py-16 text-center">
              <Music class="mx-auto mb-3 h-10 w-10 text-gray-200" />
              <p class="text-sm text-hint">暂无创意模型，请通过上方「快速添加」或「新增创意模型」添加</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add/Edit creative model dialog -->
    <Teleport to="body">
      <div v-if="showCreativeForm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" @click.self="showCreativeForm = false">
        <div class="w-full max-w-lg card card-raised p-6 max-h-[85vh] overflow-y-auto">
          <h3 class="mb-5 text-lg font-semibold text-title">{{ editingCreative ? '编辑创意模型' : '新增创意模型' }}</h3>
          <div class="space-y-4">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">名称</label>
              <input v-model="creativeForm.name" class="input" placeholder="如: MiniMax 歌词生成" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">类型</label>
              <select v-model="creativeForm.model_type" class="input">
                <option value="lyrics">歌词生成</option>
                <option value="music">音乐生成</option>
              </select>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">模型名 <span class="text-hint font-normal">(音乐模型必填)</span></label>
              <input v-model="creativeForm.model_name" class="input" :placeholder="creativeForm.model_type === 'music' ? '如: music-2.6' : '可选'" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">API Base URL <span class="text-hint font-normal">(可选)</span></label>
              <input v-model="creativeForm.base_url" class="input" placeholder="留空使用默认 https://api.minimaxi.com" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-body">API Key</label>
              <input v-model="creativeForm.api_key" type="password" class="input" placeholder="输入 MiniMax API Key" />
            </div>

            <!-- Lyrics specific -->
            <div v-if="creativeForm.model_type === 'lyrics'">
              <label class="mb-1.5 block text-sm font-medium text-body">生成模式</label>
              <select v-model="creativeForm.lyrics_mode" class="input">
                <option value="write_full_song">完整歌曲 (write_full_song)</option>
                <option value="write_verse">写主歌 (write_verse)</option>
                <option value="write_chorus">写副歌 (write_chorus)</option>
                <option value="continue_song">续写 (continue_song)</option>
              </select>
            </div>

            <!-- Music specific -->
            <div v-if="creativeForm.model_type === 'music'" class="space-y-3">
              <p class="text-sm font-medium text-body">音频设置</p>
              <div class="grid grid-cols-3 gap-3">
                <div>
                  <label class="mb-1 block text-xs text-hint">采样率 (Hz)</label>
                  <select v-model.number="creativeForm.audio_sample_rate" class="input">
                    <option :value="44100">44100</option>
                    <option :value="48000">48000</option>
                    <option :value="22050">22050</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1 block text-xs text-hint">比特率 (bps)</label>
                  <select v-model.number="creativeForm.audio_bitrate" class="input">
                    <option :value="256000">256k</option>
                    <option :value="320000">320k</option>
                    <option :value="128000">128k</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1 block text-xs text-hint">格式</label>
                  <select v-model="creativeForm.audio_format" class="input">
                    <option value="mp3">MP3</option>
                    <option value="wav">WAV</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div v-if="creativeSaveError" class="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{{ creativeSaveError }}</div>
          <div class="mt-5 flex justify-end gap-2">
            <button class="btn btn-secondary" @click="showCreativeForm = false">取消</button>
            <button class="rounded-lg bg-rose-600 px-5 py-2 text-sm font-medium text-white hover:bg-rose-500 active:scale-[0.98] transition-all" @click="saveCreative">保存创意模型</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
