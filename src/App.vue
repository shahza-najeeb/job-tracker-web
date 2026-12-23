<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
const router = useRouter()
async function logout() {
  auth.logout()
  await router.push('/login')
}
const link = 'rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'
</script>
<template>
  <div class="min-h-screen bg-slate-50">
    <header v-if="$route.name !== 'login'" class="border-b border-slate-200 bg-white">
      <nav class="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3">
        <span class="mr-4 font-bold text-slate-900">Job Tracker</span>
        <RouterLink :class="link" to="/">Board</RouterLink>
        <RouterLink :class="link" to="/companies">Companies</RouterLink>
        <RouterLink :class="link" to="/interviews">Interviews</RouterLink>
        <span
          v-if="auth.demoMode"
          class="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800"
          >Demo data</span
        >
        <span class="ml-auto text-sm text-slate-500">{{ auth.username }}</span>
        <button class="btn-ghost px-3 py-1.5 text-xs" @click="logout">Sign out</button>
      </nav>
    </header>
    <main :class="$route.name === 'login' ? '' : 'mx-auto max-w-7xl px-4 py-6'">
      <RouterView />
    </main>
  </div>
</template>
