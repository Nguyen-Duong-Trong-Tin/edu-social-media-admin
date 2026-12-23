<template>
  <div class="flex items-center gap-1.5 text-sm text-neutral-500" role="group" :aria-label="label">
    <span class="whitespace-nowrap">{{ label }}</span>
    <input type="date" :value="from" :max="to || undefined" :aria-label="`${label} từ ngày`" :class="INPUT"
      @change="emit('update:from', ($event.target as HTMLInputElement).value)" />
    <span aria-hidden="true">–</span>
    <input type="date" :value="to" :min="from || undefined" :aria-label="`${label} đến ngày`" :class="INPUT"
      @change="emit('update:to', ($event.target as HTMLInputElement).value)" />
  </div>
</template>

<script setup lang="ts">
const INPUT = 'h-9 rounded-md border border-input bg-white px-2 text-sm text-neutral-900 outline-none'
  + ' focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

// YYYY-MM-DD, both days included. Empty: no limit
defineProps<{ label: string; from: string; to: string }>();
const emit = defineEmits<{ 'update:from': [day: string]; 'update:to': [day: string] }>();
</script>
