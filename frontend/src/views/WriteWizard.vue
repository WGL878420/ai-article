<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useWizardStore } from '../stores/wizard'
import { WIZARD_STEPS } from '../types'
import { Save, Loader2, CheckCircle2 } from 'lucide-vue-next'
import WizardSidebar from '../components/wizard/WizardSidebar.vue'
import StepTopic from '../components/wizard/StepTopic.vue'
import StepWrite from '../components/wizard/StepWrite.vue'
import StepFinish from '../components/wizard/StepFinish.vue'

const wizard = useWizardStore()
const route = useRoute()

const stepInfo = computed(() => {
  const map: Record<string, { title: string; desc: string }> = {
    topic: { title: '开始创作', desc: '选择模型，输入主题' },
    write: { title: 'AI 写作', desc: wizard.topic ? `正在撰写：${wizard.topic}` : 'AI 正在生成文章' },
    finish: { title: '完成', desc: '检查文章并发布' },
  }
  return map[wizard.currentStep.id] || { title: '', desc: '' }
})

const showSaveButton = computed(() => {
  return wizard.currentStep.id !== 'topic' && wizard.content
})

onMounted(() => {
  if (route.query.topic) {
    wizard.topic = route.query.topic as string
  }
})
</script>

<template>
  <div class="flex flex-col rounded-xl bg-card shadow-sm border border-divider overflow-hidden h-full">
    <!-- Top row: stepper + step info + actions -->
    <div class="flex items-center gap-4 px-5 pt-4 pb-3 border-b border-divider">
      <WizardSidebar />
      <div id="step-actions" class="flex items-center gap-2 flex-shrink-0" />
    </div>

    <!-- Step content (fills remaining height) -->
    <div class="p-5 flex-1 min-h-0 overflow-y-auto hide-scrollbar">
      <StepTopic v-if="wizard.currentStep.id === 'topic'" />
      <StepWrite v-else-if="wizard.currentStep.id === 'write'" />
      <StepFinish v-else-if="wizard.currentStep.id === 'finish'" />
    </div>

    <!-- Bottom nav -->
    <div class="flex items-center justify-between px-6 py-4 border-t border-divider bg-canvas/50 flex-shrink-0">
      <div class="flex items-center gap-3">
        <span class="text-sm text-hint">
          步骤 {{ wizard.currentStepIndex + 1 }} / {{ WIZARD_STEPS.length }}
        </span>
        <span v-if="wizard.lastSaved" class="inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
          <CheckCircle2 class="h-3 w-3" />
          已保存 {{ wizard.lastSaved }}
        </span>
      </div>
      <div class="flex gap-3">
        <button
          v-if="showSaveButton"
          class="inline-flex items-center gap-1.5 rounded-lg border border-primary-300 px-4 h-9 text-xs font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 active:scale-[0.98] transition-all"
          :disabled="wizard.saving"
          @click="wizard.saveDraft()"
        >
          <Loader2 v-if="wizard.saving" class="h-3.5 w-3.5 animate-spin" />
          <Save v-else class="h-3.5 w-3.5" />
          {{ wizard.saving ? '保存中...' : '保存草稿' }}
        </button>
        <button
          v-if="!wizard.isFirstStep"
          class="btn btn-secondary"
          @click="wizard.prevStep()"
        >
          上一步
        </button>
        <button
          v-if="!wizard.isLastStep"
          class="btn btn-primary"
          :disabled="!wizard.canGoNext()"
          @click="wizard.nextStep()"
        >
          下一步
        </button>
      </div>
    </div>
  </div>
</template>

