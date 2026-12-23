<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import StateMessage from '@/components/StateMessage.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { useTrackerStore } from '@/stores/tracker'
import { formatDateTime, isValidUrl } from '@/utils/format'

const store = useTrackerStore()
const form = reactive({
  application: 0,
  round_name: '',
  scheduled_at: '',
  interviewer: '',
  meeting_url: '',
  outcome: 'pending' as const,
  notes: '',
})
const error = ref('')
onMounted(() => {
  if (!store.applications.length) void store.loadAll()
})
const appFor = (id: number) => store.applications.find((a) => a.id === id)
const upcoming = computed(() => store.interviews.filter((i) => i.outcome === 'pending'))

async function submit() {
  error.value = ''
  if (!form.application || !form.round_name.trim() || !form.scheduled_at) {
    error.value = 'Application, round name and date/time are required.'
    return
  }
  if (!isValidUrl(form.meeting_url)) {
    error.value = 'Meeting URL must be valid http(s).'
    return
  }
  try {
    await store.createInterview({
      ...form,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
    })
    Object.assign(form, {
      application: 0,
      round_name: '',
      scheduled_at: '',
      interviewer: '',
      meeting_url: '',
      notes: '',
    })
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not add interview'
  }
}
</script>
<template>
  <section class="space-y-4">
    <h1 class="text-2xl font-bold text-slate-900">Interviews</h1>
    <p class="text-sm text-slate-500">{{ upcoming.length }} upcoming round(s).</p>
    <form class="card grid gap-4 p-4 sm:grid-cols-2" novalidate @submit.prevent="submit">
      <div>
        <label class="label" for="application">Application *</label>
        <select id="application" v-model.number="form.application" class="input">
          <option :value="0" disabled>Select application</option>
          <option v-for="a in store.applications" :key="a.id" :value="a.id">
            {{ a.role_title }} — {{ a.company_name }}
          </option>
        </select>
      </div>
      <div>
        <label class="label" for="round">Round *</label
        ><input
          id="round"
          v-model="form.round_name"
          class="input"
          placeholder="Technical, Final…"
        />
      </div>
      <div>
        <label class="label" for="when">Scheduled at *</label
        ><input id="when" v-model="form.scheduled_at" class="input" type="datetime-local" />
      </div>
      <div>
        <label class="label" for="interviewer">Interviewer</label
        ><input id="interviewer" v-model="form.interviewer" class="input" />
      </div>
      <div>
        <label class="label" for="meeting">Meeting URL</label
        ><input id="meeting" v-model="form.meeting_url" class="input" type="url" />
      </div>
      <div>
        <label class="label" for="notes">Notes</label
        ><input id="notes" v-model="form.notes" class="input" />
      </div>
      <p v-if="error" class="text-sm text-rose-600 sm:col-span-2" role="alert">{{ error }}</p>
      <div class="sm:col-span-2"><button class="btn">Add interview</button></div>
    </form>
    <StateMessage v-if="store.loading" kind="loading" message="Loading interviews…" />
    <StateMessage
      v-else-if="store.error"
      kind="error"
      :message="store.error"
      @retry="store.loadAll"
    />
    <StateMessage
      v-else-if="!store.interviews.length"
      kind="empty"
      message="No interviews scheduled yet."
    />
    <ul v-else class="space-y-3">
      <li
        v-for="iv in store.interviews"
        :key="iv.id"
        class="card flex flex-wrap items-center justify-between gap-3 p-4"
      >
        <div>
          <p class="font-semibold text-slate-900">
            {{ iv.round_name }} — {{ appFor(iv.application)?.role_title ?? 'Application' }}
          </p>
          <p class="text-sm text-slate-500">
            {{ appFor(iv.application)?.company_name }} · {{ formatDateTime(iv.scheduled_at)
            }}<span v-if="iv.interviewer"> · {{ iv.interviewer }}</span>
          </p>
          <p v-if="iv.notes" class="text-sm text-slate-600">{{ iv.notes }}</p>
        </div>
        <div class="flex items-center gap-2">
          <StatusBadge v-if="appFor(iv.application)" :status="appFor(iv.application)!.status" />
          <span class="rounded-full bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-700">{{
            iv.outcome
          }}</span>
          <a
            v-if="iv.meeting_url"
            class="btn-ghost px-2 py-1 text-xs"
            :href="iv.meeting_url"
            target="_blank"
            rel="noopener"
            >Join</a
          >
          <button
            class="btn-ghost px-2 py-1 text-xs text-rose-600"
            @click="store.deleteInterview(iv.id)"
          >
            Delete
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>
