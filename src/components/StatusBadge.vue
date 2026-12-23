<script setup lang="ts">
import { computed } from 'vue'
import type { ApplicationStatus } from '@/types'
import { statusLabel } from '@/types'
const props = defineProps<{ status: ApplicationStatus }>()
const classes = computed(
  () =>
    ({
      saved: 'bg-slate-100 text-slate-700',
      applied: 'bg-blue-100 text-blue-700',
      screening: 'bg-amber-100 text-amber-800',
      interview: 'bg-violet-100 text-violet-700',
      offer: 'bg-emerald-100 text-emerald-700',
      rejected: 'bg-rose-100 text-rose-700',
      withdrawn: 'bg-slate-200 text-slate-600',
    })[props.status],
)
</script>
<template>
  <span class="rounded-full px-2 py-0.5 text-xs font-medium" :class="classes">{{
    statusLabel(status)
  }}</span>
</template>
