<template>
  <select :value="modelValue" :aria-label="label"
    class="h-9 max-w-full rounded-md border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)">
    <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
  </select>
</template>

<script setup lang="ts">
import type { IOption } from '@/interfaces/ui';

defineProps<{ modelValue: string; label: string; options: IOption[] }>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
</script>
