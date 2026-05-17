<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Wand2, Cpu, FileText, Rocket } from 'lucide-vue-next'

const router = useRouter()

const features = [
  { icon: Wand2, title: 'AI 智能写作', desc: '多模型 AI 驱动，从选题到成文全流程辅助' },
  { icon: Cpu, title: '多模型支持', desc: '接入主流大语言模型，灵活切换最佳效果' },
  { icon: FileText, title: '专业编辑器', desc: 'Markdown 编辑器，所见即所得排版体验' },
  { icon: Rocket, title: '一键发布', desc: '支持微信公众号、知乎、掘金等多平台一键发布' },
]
</script>

<template>
  <div class="min-h-screen bg-canvas flex flex-col items-center justify-center p-6">
    <div class="w-full max-w-lg mx-auto text-center">
      <!-- Logo -->
      <div class="mb-8 flex flex-col items-center gap-4 animate-fade-in">
        <div class="h-16 w-16 rounded-2xl bg-primary-600 flex items-center justify-center shadow-lg shadow-primary-500/25">
          <span class="text-2xl font-bold text-white">AI</span>
        </div>
        <h1 class="text-3xl font-bold text-title">AiArticle</h1>
        <p class="text-body/60 text-sm">AI 智能写作 · 多平台一键发布</p>
      </div>

      <!-- Feature cards -->
      <div class="grid grid-cols-2 gap-3 mb-8">
        <div
          v-for="f in features"
          :key="f.title"
          class="rounded-xl border border-divider bg-card p-4 text-left hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
        >
          <component :is="f.icon" class="h-5 w-5 text-primary-500 mb-2" />
          <h3 class="text-sm font-semibold text-title mb-0.5">{{ f.title }}</h3>
          <p class="text-xs text-hint leading-relaxed">{{ f.desc }}</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col gap-3">
        <button
          class="w-full py-2.5 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors shadow-sm"
          @click="router.push('/register')"
        >
          创建账号
        </button>
        <button
          class="w-full py-2.5 rounded-lg border border-divider text-body text-sm hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          @click="router.push('/login')"
        >
          我已有一个账号
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
