<template>
  <section class="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
    <h2 class="mb-3 text-base font-semibold text-neutral-900">{{ title }}</h2>
    <p v-if="error" class="text-sm text-neutral-500" role="alert">{{ error }}</p>
    <dl v-else class="grid gap-4 sm:grid-cols-3">
      <div v-for="fact in facts" :key="fact.label" class="flex flex-col">
        <dt class="text-sm text-neutral-500">{{ fact.label }}</dt>
        <dd class="text-xl font-semibold text-neutral-900">{{ fact.value }}</dd>
        <dd v-if="fact.note" class="text-xs text-neutral-500">{{ fact.note }}</dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string; facts: { label: string; value: string; note?: string }[]; error?: string }>();
</script>
