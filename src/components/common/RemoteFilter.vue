<template>
  <div class="w-48">
    <RemoteSelect :key="label" :modelValue="modelValue ? Number(modelValue) : null" :search="search"
      :initialLabel="label" :placeholder="placeholder" :withAvatar="withAvatar"
      @update:modelValue="emit('update:modelValue', $event === null ? '' : String($event))" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import type { IRemoteOption } from '@/interfaces/ui';
import RemoteSelect from './RemoteSelect.vue';

// A filter of useListQuery, which keeps an id as text in the URL. Empty: not filtered
const props = defineProps<{
  modelValue: string;
  search: (q: string) => Promise<IRemoteOption[]>;
  // The name behind the id that was in the URL
  findLabel: (id: number) => Promise<string>;
  placeholder: string;
  withAvatar?: boolean;
}>();
const emit = defineEmits<{ 'update:modelValue': [id: string] }>();

const label = ref('');
if (props.modelValue) {
  props.findLabel(Number(props.modelValue))
    .then((name) => { label.value = name; })
    .catch(() => { label.value = `#${props.modelValue}`; });
}
</script>
