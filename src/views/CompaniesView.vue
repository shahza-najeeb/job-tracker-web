<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import StateMessage from '@/components/StateMessage.vue'
import { useTrackerStore } from '@/stores/tracker'
import { isValidUrl } from '@/utils/format'

const store = useTrackerStore()
const form = reactive({ name: '', website: '', location: '', notes: '' })
const error = ref('')
onMounted(() => {
  if (!store.companies.length) void store.loadAll()
})

async function submit() {
  error.value = ''
  if (form.name.trim().length < 2) {
    error.value = 'Company name is required.'
    return
  }
  if (!isValidUrl(form.website)) {
    error.value = 'Website must be a valid http(s) URL.'
    return
  }
  try {
    await store.createCompany({ ...form, name: form.name.trim() })
    Object.assign(form, { name: '', website: '', location: '', notes: '' })
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not add company'
  }
}
const countFor = (id: number) => store.applications.filter((a) => a.company === id).length
</script>
<template>
  <section class="space-y-4">
    <h1 class="text-2xl font-bold text-slate-900">Companies</h1>
    <form class="card grid gap-4 p-4 sm:grid-cols-2" novalidate @submit.prevent="submit">
      <div>
        <label class="label" for="name">Name *</label
        ><input id="name" v-model="form.name" class="input" />
      </div>
      <div>
        <label class="label" for="website">Website</label
        ><input
          id="website"
          v-model="form.website"
          class="input"
          type="url"
          placeholder="https://…"
        />
      </div>
      <div>
        <label class="label" for="location">Location</label
        ><input id="location" v-model="form.location" class="input" placeholder="Remote" />
      </div>
      <div>
        <label class="label" for="notes">Notes</label
        ><input id="notes" v-model="form.notes" class="input" />
      </div>
      <p v-if="error" class="text-sm text-rose-600 sm:col-span-2" role="alert">{{ error }}</p>
      <div class="sm:col-span-2"><button class="btn">Add company</button></div>
    </form>
    <StateMessage v-if="store.loading" kind="loading" message="Loading companies…" />
    <StateMessage
      v-else-if="store.error"
      kind="error"
      :message="store.error"
      @retry="store.loadAll"
    />
    <StateMessage
      v-else-if="!store.companies.length"
      kind="empty"
      message="No companies yet — add your first above."
    />
    <ul v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="c in store.companies" :key="c.id" class="card p-4">
        <h2 class="font-semibold text-slate-900">{{ c.name }}</h2>
        <p class="text-sm text-slate-500">
          {{ c.location || 'Location not set' }} · {{ countFor(c.id) }} application(s)
        </p>
        <a
          v-if="c.website"
          class="text-sm text-brand-600"
          :href="c.website"
          target="_blank"
          rel="noopener"
          >{{ c.website }}</a
        >
        <p v-if="c.notes" class="mt-2 text-sm text-slate-600">{{ c.notes }}</p>
        <button
          class="btn-ghost mt-3 px-2 py-1 text-xs text-rose-600"
          @click="store.deleteCompany(c.id)"
        >
          Delete
        </button>
      </li>
    </ul>
  </section>
</template>
