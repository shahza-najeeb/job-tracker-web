<script setup lang="ts">
import { ref } from 'vue'
import type { ApplicationStatus, JobApplication } from '@/types'
import ApplicationCard from './ApplicationCard.vue'
defineProps<{ columns: { value: ApplicationStatus; label: string; items: JobApplication[] }[] }>()
const emit = defineEmits<{
  move: [id: number, status: ApplicationStatus]
  edit: [JobApplication]
  remove: [JobApplication]
}>()
const dragOver = ref<ApplicationStatus | null>(null)
function onDrop(status: ApplicationStatus, event: DragEvent) {
  dragOver.value = null
  const id = Number(event.dataTransfer?.getData('text/plain'))
  if (id) emit('move', id, status)
}
</script>
<template>
  <div class="flex gap-4 overflow-x-auto pb-4" data-testid="kanban-board">
    <section
      v-for="col in columns"
      :key="col.value"
      class="w-72 shrink-0 rounded-xl bg-slate-100 p-3 transition"
      :class="{ 'ring-2 ring-brand-500': dragOver === col.value }"
      :data-testid="`column-${col.value}`"
      @dragover.prevent="dragOver = col.value"
      @dragleave="dragOver = null"
      @drop.prevent="onDrop(col.value, $event)"
    >
      <header class="mb-3 flex items-center justify-between">
        <h2 class="text-sm font-semibold text-slate-800">{{ col.label }}</h2>
        <span class="rounded-full bg-white px-2 py-0.5 text-xs text-slate-600">{{
          col.items.length
        }}</span>
      </header>
      <div class="space-y-3">
        <ApplicationCard
          v-for="item in col.items"
          :key="item.id"
          :application="item"
          @edit="$emit('edit', $event)"
          @remove="$emit('remove', $event)"
        />
        <p v-if="!col.items.length" class="py-6 text-center text-xs text-slate-400">
          Drop applications here
        </p>
      </div>
    </section>
  </div>
</template>
