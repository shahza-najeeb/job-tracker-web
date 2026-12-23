<script setup lang="ts">
import { onMounted, ref } from 'vue'
import ApplicationForm from '@/components/ApplicationForm.vue'
import FilterBar from '@/components/FilterBar.vue'
import KanbanBoard from '@/components/KanbanBoard.vue'
import StateMessage from '@/components/StateMessage.vue'
import { useTrackerStore } from '@/stores/tracker'
import type { ApplicationPayload, JobApplication } from '@/types'

const store = useTrackerStore()
const showForm = ref(false)
const editing = ref<JobApplication | null>(null)
const formError = ref('')
onMounted(() => {
  if (!store.applications.length) void store.loadAll()
})

async function save(payload: ApplicationPayload) {
  formError.value = ''
  try {
    if (editing.value) await store.updateApplication(editing.value.id, payload)
    else await store.createApplication(payload)
    showForm.value = false
    editing.value = null
  } catch (e) {
    formError.value = e instanceof Error ? e.message : 'Save failed'
  }
}
function openCreate() {
  editing.value = null
  showForm.value = true
}
function openEdit(a: JobApplication) {
  editing.value = a
  showForm.value = true
}
async function remove(app: JobApplication) {
  if (window.confirm(`Delete ${app.role_title} at ${app.company_name}?`))
    await store.deleteApplication(app.id)
}
</script>
<template>
  <section class="space-y-4">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Application board</h1>
        <p class="text-sm text-slate-500">Drag cards between columns to update status.</p>
      </div>
      <button class="btn" @click="openCreate">+ Add application</button>
    </header>
    <p v-if="store.followUpsDue.length" class="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
      {{ store.followUpsDue.length }} follow-up(s) due:
      {{ store.followUpsDue.map((a) => a.company_name).join(', ') }}
    </p>
    <FilterBar v-model="store.filters" :sources="store.sources" />
    <StateMessage v-if="store.loading" kind="loading" message="Loading applications…" />
    <StateMessage
      v-else-if="store.error"
      kind="error"
      :message="store.error"
      @retry="store.loadAll"
    />
    <StateMessage
      v-else-if="!store.filtered.length"
      kind="empty"
      message="No applications match. Add one or clear filters."
    />
    <KanbanBoard
      v-else
      :columns="store.board"
      @move="store.moveApplication"
      @edit="openEdit"
      @remove="remove"
    />
    <div
      v-if="showForm"
      class="fixed inset-0 z-10 overflow-y-auto bg-slate-900/50 p-4"
      @click.self="showForm = false"
    >
      <div class="card mx-auto my-8 max-w-2xl p-6">
        <h2 class="mb-4 text-lg font-semibold">
          {{ editing ? 'Edit application' : 'Add application' }}
        </h2>
        <p v-if="formError" class="mb-3 text-sm text-rose-600" role="alert">{{ formError }}</p>
        <ApplicationForm
          :companies="store.companies"
          :initial="editing"
          @submit="save"
          @cancel="showForm = false"
        />
      </div>
    </div>
  </section>
</template>
