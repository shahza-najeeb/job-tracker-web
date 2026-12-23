<script setup lang="ts">
import { STATUSES } from '@/types'
import type { Filters } from '@/types'
defineProps<{ sources: string[] }>()
const model = defineModel<Filters>({ required: true })
</script>
<template>
  <div class="card flex flex-wrap items-end gap-3 p-4">
    <div class="min-w-52 flex-1">
      <label class="label" for="search">Search</label>
      <input
        id="search"
        v-model="model.search"
        class="input"
        type="search"
        placeholder="Role, company, location…"
      />
    </div>
    <div>
      <label class="label" for="status">Status</label>
      <select id="status" v-model="model.status" class="input">
        <option value="">All statuses</option>
        <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
    </div>
    <div>
      <label class="label" for="mode">Work mode</label>
      <select id="mode" v-model="model.workMode" class="input">
        <option value="">All modes</option>
        <option value="remote">Remote</option>
        <option value="hybrid">Hybrid</option>
        <option value="onsite">On-site</option>
      </select>
    </div>
    <div>
      <label class="label" for="source">Source</label>
      <select id="source" v-model="model.source" class="input">
        <option value="">All sources</option>
        <option v-for="s in sources" :key="s" :value="s">{{ s }}</option>
      </select>
    </div>
    <button class="btn-ghost" @click="model = { search: '', status: '', workMode: '', source: '' }">
      Clear
    </button>
  </div>
</template>
