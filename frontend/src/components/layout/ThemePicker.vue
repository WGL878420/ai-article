<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '../../stores/app'

const app = useAppStore()
const open = ref(false)

const themes = [
  { id: 'indigo', label: 'Indigo', color: '#4F46E5' },
  { id: 'blue', label: 'Blue', color: '#2563EB' },
  { id: 'teal', label: 'Teal', color: '#0D9488' },
  { id: 'emerald', label: 'Emerald', color: '#059669' },
  { id: 'rose', label: 'Rose', color: '#E11D48' },
  { id: 'violet', label: 'Violet', color: '#7C3AED' },
  { id: 'orange', label: 'Orange', color: '#EA580C' },
  { id: 'amber', label: 'Amber', color: '#D97706' },
  { id: 'pink', label: 'Pink', color: '#DB2777' },
  { id: 'cyan', label: 'Cyan', color: '#0891B2' },
  { id: 'stone', label: 'Stone', color: '#57534E' },
  { id: 'purple', label: 'Purple', color: '#9333EA' },
]
</script>

<template>
  <div class="relative">
    <button
      class="flex h-8 w-8 items-center justify-center rounded-lg text-lg hover:bg-gray-100"
      @click="open = !open"
      title="切换主题"
    >
      🎨
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        class="fixed inset-0 z-40"
        @click="open = false"
      />
    </Teleport>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="scale-95 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="scale-95 opacity-0"
    >
      <div
        v-if="open"
        class="absolute right-0 top-10 z-50 w-64 card card-raised p-4 rounded-2xl"
      >
        <h3 class="mb-3 text-xs font-semibold text-title tracking-wide">主题色</h3>
        <div class="mb-3 grid grid-cols-6 gap-2">
          <button
            v-for="t in themes"
            :key="t.id"
            class="h-7 w-7 rounded-full ring-2 ring-transparent transition-all hover:scale-110"
            :class="app.theme === t.id ? 'ring-gray-400 scale-110' : ''"
            :style="{ backgroundColor: t.color }"
            :title="t.label"
            @click="app.setTheme(t.id)"
          />
        </div>
        <p class="text-xs text-hint">{{ app.themeLabel }} — 共 12 色</p>
      </div>
    </Transition>
  </div>
</template>
