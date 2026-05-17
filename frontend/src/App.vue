<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from './stores/app'
import { useAuthStore } from './stores/auth'
import Sidebar from './components/layout/Sidebar.vue'
import PlatformFloat from './components/platform/PlatformFloat.vue'

const route = useRoute()
const app = useAppStore()
const auth = useAuthStore()

const isBlankLayout = computed(() => route.meta.layout === 'blank')
</script>

<template>
  <template v-if="isBlankLayout">
    <router-view v-slot="{ Component }">
      <component :is="Component" />
    </router-view>
  </template>
  <template v-else>
    <div class="flex h-screen overflow-x-hidden overflow-y-hidden bg-canvas">
      <Sidebar />
      <div
        class="flex flex-1 flex-col min-w-0 pb-14 lg:pb-0"
        :class="[app.sidebarCollapsed ? 'lg:ml-14' : 'lg:ml-[220px]']"
      >
        <main class="flex-1 min-h-0 flex flex-col">
          <div class="flex-1 min-h-0 overflow-y-auto hide-scrollbar w-full p-2.5 relative">
            <router-view v-slot="{ Component }">
              <keep-alive :include="['TerminalView']">
                <component :is="Component" />
              </keep-alive>
            </router-view>
          </div>
        </main>
      </div>
      <PlatformFloat />
    </div>
  </template>
</template>

