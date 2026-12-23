<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { ApplicationPayload, Company, JobApplication } from '@/types'
import { STATUSES } from '@/types'
import { isValidUrl } from '@/utils/format'

const props = defineProps<{ companies: Company[]; initial?: JobApplication | null }>()
const emit = defineEmits<{ submit: [ApplicationPayload]; cancel: [] }>()
const form = reactive({
  company: props.initial?.company ?? props.companies[0]?.id ?? 0,
  role_title: props.initial?.role_title ?? '',
  status: props.initial?.status ?? 'saved',
  work_mode: props.initial?.work_mode ?? 'remote',
  location: props.initial?.location ?? '',
  source: props.initial?.source ?? '',
  job_url: props.initial?.job_url ?? '',
  applied_date: props.initial?.applied_date ?? '',
  next_follow_up: props.initial?.next_follow_up ?? '',
  resume_version: props.initial?.resume_version ?? '',
  notes: props.initial?.notes ?? '',
})
const touched = ref(false)
const errors = computed(() => ({
  company: form.company ? '' : 'Select a company (add one on the Companies page first).',
  role_title: form.role_title.trim().length >= 2 ? '' : 'Role title is required.',
  job_url: isValidUrl(form.job_url) ? '' : 'Enter a valid http(s) URL.',
}))
const valid = computed(() => !Object.values(errors.value).some(Boolean))
function onSubmit() {
  touched.value = true
  if (!valid.value) return
  emit('submit', {
    ...form,
    role_title: form.role_title.trim(),
    applied_date: form.applied_date || null,
    next_follow_up: form.next_follow_up || null,
  } as ApplicationPayload)
}
</script>
<template>
  <form class="space-y-4" novalidate @submit.prevent="onSubmit">
    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label class="label" for="company">Company *</label>
        <select id="company" v-model.number="form.company" class="input">
          <option v-for="c in companies" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <p v-if="touched && errors.company" class="mt-1 text-xs text-rose-600">
          {{ errors.company }}
        </p>
      </div>
      <div>
        <label class="label" for="role">Role title *</label>
        <input id="role" v-model="form.role_title" class="input" placeholder="Backend Engineer" />
        <p v-if="touched && errors.role_title" class="mt-1 text-xs text-rose-600">
          {{ errors.role_title }}
        </p>
      </div>
      <div>
        <label class="label" for="status">Status</label>
        <select id="status" v-model="form.status" class="input">
          <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
      </div>
      <div>
        <label class="label" for="mode">Work mode</label>
        <select id="mode" v-model="form.work_mode" class="input">
          <option value="remote">Remote</option>
          <option value="hybrid">Hybrid</option>
          <option value="onsite">On-site</option>
        </select>
      </div>
      <div>
        <label class="label" for="location">Location</label
        ><input id="location" v-model="form.location" class="input" />
      </div>
      <div>
        <label class="label" for="source">Source</label
        ><input id="source" v-model="form.source" class="input" placeholder="LinkedIn, referral…" />
      </div>
      <div class="sm:col-span-2">
        <label class="label" for="url">Job URL</label>
        <input id="url" v-model="form.job_url" class="input" type="url" placeholder="https://…" />
        <p v-if="touched && errors.job_url" class="mt-1 text-xs text-rose-600">
          {{ errors.job_url }}
        </p>
      </div>
      <div>
        <label class="label" for="applied">Applied date</label
        ><input id="applied" v-model="form.applied_date" class="input" type="date" />
      </div>
      <div>
        <label class="label" for="follow">Next follow-up</label
        ><input id="follow" v-model="form.next_follow_up" class="input" type="date" />
      </div>
      <div>
        <label class="label" for="resume">Resume version</label
        ><input id="resume" v-model="form.resume_version" class="input" placeholder="backend-v2" />
      </div>
    </div>
    <div>
      <label class="label" for="notes">Notes</label
      ><textarea id="notes" v-model="form.notes" class="input" rows="3" />
    </div>
    <div class="flex justify-end gap-2">
      <button type="button" class="btn-ghost" @click="$emit('cancel')">Cancel</button>
      <button type="submit" class="btn">{{ initial ? 'Save changes' : 'Add application' }}</button>
    </div>
  </form>
</template>
