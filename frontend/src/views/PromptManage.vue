<script setup lang="ts">
import { ref } from 'vue'
import { Command, RotateCcw } from 'lucide-vue-next'

const steps = [
  { id: 'S01', name: '热点抓取' },
  { id: 'S02', name: '选题' },
  { id: 'S03', name: '框架生成' },
  { id: 'S04', name: '内容增强' },
  { id: 'S05', name: '写作' },
  { id: 'S06', name: 'SEO 优化' },
  { id: 'S07', name: '配图' },
]

const defaultPrompts: Record<string, string> = {
  S01: '从 {source} 获取实时热搜数据，返回标题、热度、排名、链接等信息。',
  S02: '根据用户选中的热点 "{topic}"，推荐 3 个不同角度的写作切入点，考虑目标读者和写作目的。\n\n写作意图: {intent}',
  S03: '你是专业的文章策划。请为以下主题设计详细文章大纲：\n\n主题: {topic}\n文章类型: {articleType}\n\n请用 Markdown 格式输出大纲，包含 H1 和 H2 标题。',
  S04: '为以下主题补充背景资料、数据、案例和金句推荐。\n\n主题: {topic}\n大纲: {outline}',
  S05: '你是一位专业的内容创作者。根据用户提供的主题和大纲，生成一篇结构完整、内容丰富的文章。\n\n主题: {topic}\n大纲: {outline}\n文章类型: {articleType}\n写作风格: {style}\n\n要求:\n1. 语言流畅，逻辑清晰\n2. 适当使用数据和案例\n3. 段落之间过渡自然\n4. 结尾有总结和升华',
  S06: '你是 SEO 优化专家。请分析以下文章并提供优化建议。输出 JSON 格式。\n\n标题: {title}\n内容: {content}\n\n输出: {{"seo_title": "...", "summary": "...", "tags": ["标签1", "标签2"], "sensitive_words": []}}',
  S07: '为文章选择/生成配图。根据内容风格选择合适的图片风格：写实、插画、3D、水墨、赛博朋克等。',
}

const activeStep = ref('S05')
const prompts = ref({ ...defaultPrompts })
const editing = ref(false)
const editText = ref('')
const saved = ref(false)

function selectStep(step: string) {
  editing.value = false
  activeStep.value = step
}

function startEdit() {
  editText.value = prompts.value[activeStep.value]
  editing.value = true
}

function savePrompt() {
  prompts.value[activeStep.value] = editText.value
  editing.value = false
  saved.value = true
  setTimeout(() => saved.value = false, 2000)
}

function restoreDefault() {
  prompts.value[activeStep.value] = defaultPrompts[activeStep.value]
  if (editing.value) editText.value = defaultPrompts[activeStep.value]
  else editing.value = false
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-2">
      <Command class="h-6 w-6 text-primary-500" />
      <h1 class="font-display text-2xl font-bold text-title">Prompt 管理</h1>
    </div>

    <div class="flex gap-6">
      <div class="w-48 flex-shrink-0 space-y-1">
        <button
          v-for="s in steps" :key="s.id"
          class="w-full rounded-lg px-4 py-2 text-left text-sm font-medium transition-colors"
          :class="activeStep === s.id ? 'bg-primary-50 text-primary-700' : 'text-body hover:bg-gray-100'"
          @click="selectStep(s.id)"
        >
          {{ s.name }}
        </button>
      </div>

      <div class="flex-1 card p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-title">
            {{ steps.find(s => s.id === activeStep)?.name }} Prompt 模板
          </h2>
          <div class="flex gap-2">
            <button class="btn btn-secondary px-3 py-1.5" @click="restoreDefault">
              <RotateCcw class="h-3.5 w-3.5" />恢复默认
            </button>
            <button v-if="!editing" class="btn btn-primary py-1.5" @click="startEdit">编辑</button>
            <button v-else class="btn btn-primary py-1.5" @click="savePrompt">保存</button>
          </div>
        </div>

        <div v-if="!editing" class="rounded-lg bg-gray-50 p-4">
          <pre class="text-sm font-mono text-body whitespace-pre-wrap">{{ prompts[activeStep] }}</pre>
        </div>

        <textarea
          v-else
          v-model="editText"
          class="input min-h-[300px] p-4 font-mono resize-y"
        />

        <div class="mt-4 p-3 rounded-lg bg-blue-50 text-xs text-blue-700">
          可用变量: <code class="bg-blue-100 px-1 rounded">{topic}</code>
          <code class="bg-blue-100 px-1 rounded">{outline}</code>
          <code class="bg-blue-100 px-1 rounded">{articleType}</code>
          <code class="bg-blue-100 px-1 rounded">{style}</code>
          <code class="bg-blue-100 px-1 rounded">{intent}</code>
          <code class="bg-blue-100 px-1 rounded">{source}</code>
          <code class="bg-blue-100 px-1 rounded">{title}</code>
          <code class="bg-blue-100 px-1 rounded">{content}</code>
        </div>

        <p v-if="saved" class="mt-2 text-sm text-green-600 animate-pulse">提示词已保存</p>
      </div>
    </div>
  </div>
</template>
