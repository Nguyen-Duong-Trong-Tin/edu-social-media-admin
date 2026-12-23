<template>
  <ComboboxRoot :model-value="modelValue ?? undefined" :ignore-filter="true" :open="isOpen" :disabled="disabled"
    class="relative" @update:model-value="select" @update:open="setOpen">
    <ComboboxAnchor class="relative">
      <ComboboxInput :id="id" :display-value="() => label" :placeholder="placeholder" autocomplete="off"
        class="h-9 w-full rounded-md border border-input bg-white px-2.5 pr-9 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
        @input="onInput" @click="setOpen(true)" />
      <button v-if="modelValue && !disabled" type="button" aria-label="Bỏ chọn"
        class="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700" @click="clear">
        <X class="size-4" />
      </button>
      <ChevronsUpDown v-else class="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
        aria-hidden="true" />
    </ComboboxAnchor>
    <ComboboxPortal>
      <ComboboxContent position="popper" :side-offset="4"
        class="z-[60] max-h-64 w-[var(--reka-combobox-trigger-width)] overflow-y-auto rounded-lg border border-neutral-200 bg-white p-1 shadow-lg">
        <p v-if="error || !results.length" class="px-2.5 py-3 text-sm text-neutral-500" role="status">
          {{ error || (isLoading ? 'Đang tìm…' : 'Không tìm thấy.') }}
        </p>
        <ComboboxItem v-for="option in results" :key="option.id" :value="option.id" :text-value="option.label"
          class="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-sm outline-none data-[highlighted]:bg-neutral-100 data-[state=checked]:font-medium">
          <UserAvatar v-if="withAvatar" size="sm" :name="option.label" :src="option.avatar" />
          <span class="min-w-0">
            <span class="block truncate">{{ option.label }}</span>
            <span v-if="option.subtitle" class="block truncate text-xs text-neutral-500">{{ option.subtitle }}</span>
          </span>
        </ComboboxItem>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  ComboboxAnchor, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxPortal, ComboboxRoot, type AcceptableValue,
} from 'reka-ui';
import { ChevronsUpDown, X } from 'lucide-vue-next';

import { useRemoteSearch } from '@/composables/useRemoteSearch';
import type { IRemoteOption } from '@/interfaces/ui';
import UserAvatar from './UserAvatar.vue';

// Searches on the server, so that it finds rows a list of the first hundred would lack
const props = withDefaults(defineProps<{
  modelValue: number | null;
  search: (q: string) => Promise<IRemoteOption[]>;
  // The name of the value that is there from the start
  initialLabel?: string;
  placeholder?: string;
  id?: string;
  disabled?: boolean;
  withAvatar?: boolean;
}>(), { initialLabel: '', placeholder: 'Gõ để tìm…', id: undefined });
const emit = defineEmits<{ 'update:modelValue': [id: number | null] }>();

const { keyword, results, isLoading, error, run } = useRemoteSearch<IRemoteOption>((q) => props.search(q));
const isOpen = ref(false);
const label = ref(props.initialLabel);

watch(() => props.initialLabel, (value) => { label.value = value; });
watch(() => props.modelValue, (value) => { if (value === null) label.value = ''; });

const setOpen = (open: boolean) => {
  if (open === isOpen.value) return;
  isOpen.value = open;
  // Opened again, it offers everything, not what matched last time
  if (open) {
    if (keyword.value) keyword.value = '';
    else run();
  }
};

const onInput = (event: Event) => {
  isOpen.value = true;
  keyword.value = (event.target as HTMLInputElement).value;
};

const select = (value: AcceptableValue) => {
  const option = results.value.find((item) => item.id === value);
  if (!option) return;
  label.value = option.label;
  emit('update:modelValue', option.id);
};

const clear = () => {
  label.value = '';
  emit('update:modelValue', null);
};
</script>
