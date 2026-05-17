<script setup lang="ts">
import { useWizardStore } from '../../stores/wizard'
import { WIZARD_STEPS } from '../../types'
import { Check } from 'lucide-vue-next'

const wizard = useWizardStore()
</script>

<template>
  <div class="flex items-center justify-center">
    <div class="inline-flex items-center">
      <template v-for="(step, idx) in WIZARD_STEPS" :key="step.id">
        <button
          class="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-all"
          :class="[
            wizard.currentStep.id === step.id
              ? 'text-primary-700 dark:text-primary-300'
              : wizard.completedSteps.has(step.id)
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-gray-400 dark:text-gray-600',
            wizard.completedSteps.has(step.id) ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800' : 'cursor-default',
          ]"
          @click="wizard.completedSteps.has(step.id) ? wizard.goToStep(idx) : undefined"
          :title="step.description"
        >
          <span
            class="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-all"
            :class="[
              wizard.currentStep.id === step.id
                ? 'bg-primary-600 text-white shadow-sm'
                : wizard.completedSteps.has(step.id)
                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400',
            ]"
          >
            <Check v-if="wizard.completedSteps.has(step.id)" class="h-3 w-3" />
            <template v-else>{{ idx + 1 }}</template>
          </span>
          <span>{{ step.title }}</span>
        </button>
        <span v-if="idx < WIZARD_STEPS.length - 1" class="h-px w-6 bg-gray-200 dark:bg-gray-700 flex-shrink-0 mx-1" />
      </template>
    </div>
  </div>
</template>
