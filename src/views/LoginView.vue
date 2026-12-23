<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const mode = ref<'login' | 'register'>('login')
const username = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)
const valid = computed(
  () =>
    username.value.trim().length >= 3 &&
    password.value.length >= 8 &&
    (mode.value === 'login' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)),
)

async function submit() {
  if (!valid.value) {
    error.value =
      'Username (3+ chars), a valid email to register, and password (8+ chars) are required.'
    return
  }
  busy.value = true
  error.value = ''
  try {
    if (mode.value === 'login') await auth.login(username.value.trim(), password.value)
    else await auth.register(username.value.trim(), email.value.trim(), password.value)
    await router.push(String(route.query.redirect ?? '/'))
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Authentication failed'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <main class="mx-auto flex min-h-screen max-w-md items-center px-4">
    <form class="card w-full space-y-4 p-6" novalidate @submit.prevent="submit">
      <h1 class="text-xl font-bold text-slate-900">Job Tracker</h1>
      <p class="text-sm text-slate-500">Track applications, companies and interviews.</p>
      <p v-if="auth.demoMode" class="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
        Demo mode is on — any username/password works, data is fictional.
      </p>
      <div>
        <label class="label" for="username">Username</label
        ><input id="username" v-model="username" class="input" autocomplete="username" />
      </div>
      <div v-if="mode === 'register'">
        <label class="label" for="email">Email</label
        ><input id="email" v-model="email" class="input" type="email" autocomplete="email" />
      </div>
      <div>
        <label class="label" for="password">Password</label
        ><input
          id="password"
          v-model="password"
          class="input"
          type="password"
          autocomplete="current-password"
        />
      </div>
      <p v-if="error" class="text-sm text-rose-600" role="alert">{{ error }}</p>
      <button class="btn w-full" :disabled="busy">
        {{ busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account' }}
      </button>
      <button
        type="button"
        class="w-full text-sm text-brand-600"
        @click="mode = mode === 'login' ? 'register' : 'login'"
      >
        {{ mode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in' }}
      </button>
    </form>
  </main>
</template>
