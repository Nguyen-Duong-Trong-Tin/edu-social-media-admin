<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium text-neutral-800">
      {{ label }}<span v-if="required" class="text-red-600" aria-hidden="true"> *</span>
    </label>
    <slot :id="id" />
    <p v-if="hint" class="text-xs text-neutral-500">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue';

defineProps<{ label: string; hint?: string; required?: boolean }>();
const id = useId();
</script>
