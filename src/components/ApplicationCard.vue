<script setup lang="ts">
import type { JobApplication } from '@/types'
import { formatDate, salaryRange } from '@/utils/format'
defineProps<{ application: JobApplication }>()
defineEmits<{ edit: [JobApplication]; remove: [JobApplication] }>()
</script>
<template>
  <article
    class="card cursor-grab p-3 active:cursor-grabbing"
    draggable="true"
    :data-testid="`application-${application.id}`"
    @dragstart="$event.dataTransfer?.setData('text/plain', String(application.id))"
  >
    <h3 class="text-sm font-semibold text-slate-900">{{ application.role_title }}</h3>
    <p class="text-sm text-slate-600">{{ application.company_name }}</p>
    <p class="mt-1 text-xs capitalize text-slate-500">
      {{ application.work_mode
      }}<span v-if="application.location"> · {{ application.location }}</span>
    </p>
    <p
      v-if="
        salaryRange(application.salary_min, application.salary_max, application.salary_currency)
      "
      class="mt-1 text-xs text-slate-500"
    >
      {{ salaryRange(application.salary_min, application.salary_max, application.salary_currency) }}
    </p>
    <p
      v-if="application.next_follow_up"
      class="mt-1 text-xs"
      :class="application.is_follow_up_due ? 'font-semibold text-rose-600' : 'text-slate-500'"
    >
      Follow up {{ formatDate(application.next_follow_up)
      }}{{ application.is_follow_up_due ? ' — due' : '' }}
    </p>
    <div class="mt-3 flex gap-2">
      <button class="btn-ghost px-2 py-1 text-xs" @click="$emit('edit', application)">Edit</button>
      <button
        class="btn-ghost px-2 py-1 text-xs text-rose-600"
        @click="$emit('remove', application)"
      >
        Delete
      </button>
      <a
        v-if="application.job_url"
        class="btn-ghost px-2 py-1 text-xs"
        :href="application.job_url"
        target="_blank"
        rel="noopener"
        >Posting</a
      >
    </div>
  </article>
</template>
