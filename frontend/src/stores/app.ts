import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // Theme
  const theme = ref(localStorage.getItem('aiarticle-theme') || 'blue')
  const themeLabel = computed(() => {
    const labels: Record<string, string> = {
      indigo: 'Indigo', blue: 'Blue', teal: 'Teal', emerald: 'Emerald',
      rose: 'Rose', violet: 'Violet', orange: 'Orange', amber: 'Amber',
      pink: 'Pink', cyan: 'Cyan', stone: 'Stone', purple: 'Purple',
    }
    return labels[theme.value] || 'Indigo'
  })

  function setTheme(t: string) {
    theme.value = t
    document.documentElement.dataset.theme = t
    localStorage.setItem('aiarticle-theme', t)
  }

  // Dark mode
  const darkMode = ref(localStorage.getItem('aiarticle-dark-mode') === 'true')

  function toggleDarkMode() {
    darkMode.value = !darkMode.value
    localStorage.setItem('aiarticle-dark-mode', String(darkMode.value))
    document.documentElement.classList.toggle('dark', darkMode.value)
  }

  // Sidebar
  const sidebarCollapsed = ref(localStorage.getItem('aiarticle-sidebar-collapsed') === 'true')

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
    localStorage.setItem('aiarticle-sidebar-collapsed', String(sidebarCollapsed.value))
  }

  // License
  const licenseValid = ref(false)
  const licenseCustomer = ref('')
  const licenseExpireDate = ref('')
  const licenseFeatures = ref<string[]>([])

  const licenseDaysLeft = computed(() => {
    if (!licenseExpireDate.value) return 0
    const now = Date.now()
    const expire = new Date(licenseExpireDate.value).getTime()
    return Math.max(0, Math.ceil((expire - now) / (1000 * 60 * 60 * 24)))
  })

  const licenseExpiringSoon = computed(() => licenseValid.value && licenseDaysLeft.value > 0 && licenseDaysLeft.value <= 30)
  const licenseHardwareMismatch = ref(false)
  const licenseExpired = ref(false)
  const licenseSource = ref<string>('')

  function hasLicenseFeature(_feature: string): boolean {
    return true
  }

  async function fetchLicenseInfo() { /* no-op in web mode */ }

  // Init on load
  document.documentElement.dataset.theme = theme.value
  if (darkMode.value) document.documentElement.classList.add('dark')

  return {
    theme, themeLabel, setTheme,
    darkMode, toggleDarkMode,
    sidebarCollapsed, toggleSidebar,
    licenseValid, licenseCustomer, licenseExpireDate, licenseDaysLeft, licenseExpiringSoon,
    licenseFeatures, hasLicenseFeature,
    fetchLicenseInfo,
  }
})
