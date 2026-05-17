import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'

export interface User {
  id: number
  email: string
  username: string
  nickname: string
  avatar_url: string | null
  avatar_color: string
  bio: string | null
  status: string
  last_login_at?: string
  created_at?: string
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null)
  const user = ref<User | null>(null)
  const loading = ref(false)

  const isLoggedIn = computed(() => !!token.value && !!user.value)

  function setAuth(t: string, u: User) {
    token.value = t
    user.value = u
    localStorage.setItem('auth_token', t)
    localStorage.setItem('auth_user', JSON.stringify(u))
  }

  function clearAuth() {
    token.value = null
    user.value = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  async function init() {
    const savedToken = localStorage.getItem('auth_token')
    const savedUser = localStorage.getItem('auth_user')
    if (!savedToken || !savedUser) return false

    token.value = savedToken
    try {
      user.value = JSON.parse(savedUser)
    } catch {
      clearAuth()
      return false
    }

    // Verify token is still valid by fetching profile
    try {
      const res = await axios.get('/api/auth/profile', {
        headers: { Authorization: `Bearer ${savedToken}` },
      })
      if (res.data.code === 200) {
        user.value = res.data.data
        return true
      }
    } catch {
      // Token expired or invalid
      clearAuth()
      return false
    }

    clearAuth()
    return false
  }

  async function login(account: string, password: string) {
    loading.value = true
    try {
      const res = await axios.post('/api/auth/login', { account, password })
      if (res.data.code === 200) {
        setAuth(res.data.data.token, res.data.data.user)
        return { success: true }
      }
      return { success: false, message: res.data.message }
    } catch (e: any) {
      return { success: false, message: e.response?.data?.message || '登录失败' }
    } finally {
      loading.value = false
    }
  }

  async function register(data: {
    email: string
    username: string
    nickname: string
    password: string
    invite_code?: string
  }) {
    loading.value = true
    try {
      const res = await axios.post('/api/auth/register', data)
      if (res.data.code === 200) {
        setAuth(res.data.data.token, res.data.data.user)
        return { success: true }
      }
      return { success: false, message: res.data.message }
    } catch (e: any) {
      return { success: false, message: e.response?.data?.message || '注册失败' }
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    clearAuth()
  }

  async function fetchProfile() {
    try {
      const res = await axios.get('/api/auth/profile')
      if (res.data.code === 200) {
        user.value = res.data.data
        localStorage.setItem('auth_user', JSON.stringify(res.data.data))
      }
    } catch {}
  }

  async function updateProfile(data: { nickname?: string; bio?: string }) {
    const res = await axios.put('/api/auth/profile', data)
    if (res.data.code === 200) {
      user.value = { ...user.value!, ...res.data.data }
      localStorage.setItem('auth_user', JSON.stringify(user.value))
    }
    return res.data
  }

  async function uploadAvatar(file: File) {
    const form = new FormData()
    form.append('avatar', file)
    const res = await axios.post('/api/auth/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    if (res.data.code === 200) {
      user.value!.avatar_url = res.data.data.avatar_url
      localStorage.setItem('auth_user', JSON.stringify(user.value))
    }
    return res.data
  }

  async function changePassword(oldPassword: string, newPassword: string) {
    const res = await axios.put('/api/auth/password', { old_password: oldPassword, new_password: newPassword })
    return res.data
  }

  return {
    token,
    user,
    loading,
    isLoggedIn,
    init,
    login,
    register,
    logout,
    fetchProfile,
    updateProfile,
    uploadAvatar,
    changePassword,
  }
})
