<script setup lang="ts">
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/vue'
import { Check, ChevronDown } from 'lucide-vue-next'

export interface SelectOption {
  label: string
  value: string | number | null
  disabled?: boolean
}

const props = withDefaults(defineProps<{
  modelValue: string | number | null
  options: SelectOption[]
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  align?: 'left' | 'right'
}>(), {
  placeholder: '请选择',
  size: 'md',
  align: 'left',
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number | null]
}>()

function select(value: any) {
  emit('update:modelValue', value)
}

const selectedLabel = computed(() => {
  const opt = props.options.find(o => o.value === props.modelValue)
  return opt?.label || props.placeholder
})

import { computed } from 'vue'

const sizeClass = {
  sm: 'h-8 text-xs',
  md: 'h-9 text-sm',
  lg: 'h-10 text-sm',
}[props.size]

const optionSizeClass = {
  sm: 'text-xs py-1.5 px-3',
  md: 'text-sm py-2 px-3',
  lg: 'text-sm py-2.5 px-3',
}[props.size]
</script>

<template>
  <Listbox :model-value="modelValue" @update:model-value="select" as="div" class="relative">
    <ListboxButton
      :class="[
        sizeClass,
        'flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 w-full outline-none cursor-pointer text-body hover:border-gray-300 dark:hover:border-gray-600 transition-colors',
        modelValue === null || modelValue === '' ? 'text-hint' : ''
      ]"
    >
      <span class="flex-1 truncate text-left">{{ selectedLabel }}</span>
      <ChevronDown class="h-3.5 w-3.5 text-hint/50 flex-shrink-0" />
    </ListboxButton>

    <transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <ListboxOptions
        :class="[
          align === 'right' ? 'right-0' : 'left-0',
          'absolute z-50 mt-1 min-w-[var(--button-width,auto)] w-full max-h-60 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg py-1 focus:outline-none',
        ]"
      >
        <ListboxOption
          v-for="option in options"
          :key="String(option.value)"
          :value="option.value"
          :disabled="option.disabled"
          v-slot="{ active, selected }"
        >
          <div
            :class="[
              optionSizeClass,
              'flex items-center justify-between cursor-pointer select-none',
              active ? 'bg-gray-50 dark:bg-gray-800' : '',
              option.disabled ? 'opacity-40 cursor-not-allowed' : '',
              selected ? 'font-medium text-primary-600' : 'text-body',
            ]"
          >
            <span class="truncate">{{ option.label }}</span>
            <Check v-if="selected" class="h-3.5 w-3.5 text-primary-500 flex-shrink-0 ml-2" />
          </div>
        </ListboxOption>
      </ListboxOptions>
    </transition>
  </Listbox>
</template>
