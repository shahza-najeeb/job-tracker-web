import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api, DEMO_MODE, tokenStore } from '@/api/client'

export const useAuthStore = defineStore('auth', () => {
  const username = ref(localStorage.getItem('job-tracker.user') ?? '')
  const isAuthenticated = computed(() => DEMO_MODE || Boolean(tokenStore.access))
  const demoMode = DEMO_MODE

  async function login(user: string, password: string) {
    await api.login(user, password)
    username.value = user
    localStorage.setItem('job-tracker.user', user)
  }
  async function register(user: string, email: string, password: string) {
    await api.register(user, email, password)
    username.value = user
    localStorage.setItem('job-tracker.user', user)
  }
  function logout() {
    api.logout()
    username.value = ''
    localStorage.removeItem('job-tracker.user')
  }
  return { username, isAuthenticated, demoMode, login, register, logout }
})
