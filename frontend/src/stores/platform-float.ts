import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface FloatAccount {
  id: number
  platform_id: number
  label: string
  account_name: string | null
  auth_status: 'unauthenticated' | 'authenticated' | 'expired'
}

export interface FloatPlatformGroup {
  platformId: number
  platformType: string
  accounts: FloatAccount[]
}

export type OpenMode = 'tab' | 'window'

export const usePlatformFloatStore = defineStore('platform-float', () => {
  const groups = ref<FloatPlatformGroup[]>([])

  const openMode = ref<OpenMode>(
    (localStorage.getItem('platform-float-open-mode') as OpenMode) || 'tab'
  )

  const hasOpenAccounts = computed(() => groups.value.length > 0)

  const totalAccounts = computed(() =>
    groups.value.reduce((sum, g) => sum + g.accounts.length, 0)
  )

  function setOpenMode(mode: OpenMode) {
    openMode.value = mode
    localStorage.setItem('platform-float-open-mode', mode)
  }

  function addAccount(platformId: number, platformType: string, account: FloatAccount) {
    let group = groups.value.find(g => g.platformId === platformId)
    if (!group) {
      group = { platformId, platformType, accounts: [] }
      groups.value.push(group)
    }
    if (!group.accounts.find(a => a.id === account.id)) {
      group.accounts.push(account)
    }
  }

  function removeAccount(platformId: number, accountId: number) {
    const group = groups.value.find(g => g.platformId === platformId)
    if (!group) return
    group.accounts = group.accounts.filter(a => a.id !== accountId)
    if (group.accounts.length === 0) {
      groups.value = groups.value.filter(g => g.platformId !== platformId)
    }
    try {
      const key = `platform-tabs-${platformId}`
      const raw = localStorage.getItem(key)
      if (raw) {
        const data = JSON.parse(raw)
        data.tabs = (data.tabs || []).filter((id: number) => id !== accountId)
        if (data.activeTabId === accountId) {
          data.activeTabId = data.tabs[data.tabs.length - 1] || null
        }
        localStorage.setItem(key, JSON.stringify(data))
      }
    } catch {}
  }

  function clearAll() {
    groups.value = []
  }

  return {
    groups,
    openMode,
    hasOpenAccounts,
    totalAccounts,
    setOpenMode,
    addAccount,
    removeAccount,
    clearAll,
  }
})
