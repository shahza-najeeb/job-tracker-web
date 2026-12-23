<script setup lang="ts">
defineProps<{ kind: 'loading' | 'error' | 'empty'; message: string }>()
defineEmits<{ retry: [] }>()
</script>
<template>
  <div class="card p-8 text-center" role="status">
    <p v-if="kind === 'loading'" class="animate-pulse text-slate-600">{{ message }}</p>
    <template v-else-if="kind === 'error'">
      <p class="font-medium text-rose-700">{{ message }}</p>
      <button class="btn mt-4" @click="$emit('retry')">Try again</button>
    </template>
    <p v-else class="text-slate-500">{{ message }}</p>
  </div>
</template>
