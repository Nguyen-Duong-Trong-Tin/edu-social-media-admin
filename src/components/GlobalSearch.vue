<template>
  <ComboboxRoot :open="isOpen && keyword.trim().length >= MIN_LENGTH" :ignore-filter="true" :model-value="undefined"
    :reset-search-term-on-blur="false" class="min-w-0 flex-1 max-w-md" @update:open="isOpen = $event">
    <ComboboxAnchor class="relative block">
      <Search class="top-1/2 size-4 -translate-y-1/2 text-neutral-400 absolute left-3" aria-hidden="true" />
      <ComboboxInput ref="input" v-model="keyword" autocomplete="off" aria-label="Tìm người dùng, nhóm, cuộc họp"
        placeholder="Tìm người dùng, nhóm, cuộc họp"
        class="h-10 w-full rounded-lg border border-transparent bg-neutral-100 pl-9 pr-3 sm:pr-16 text-sm outline-none focus-visible:border-ring focus-visible:bg-white focus-visible:ring-3 focus-visible:ring-ring/50"
        @input="isOpen = true" @focus="isOpen = true" @keydown.esc="isOpen = false" />
      <kbd
        class="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-neutral-300 bg-white px-1.5 text-xs text-neutral-500 sm:block">
        {{ shortcut }}
      </kbd>
    </ComboboxAnchor>
    <ComboboxPortal>
      <ComboboxContent position="popper" :side-offset="6"
        class="z-40 max-h-[70vh] w-[max(var(--reka-combobox-trigger-width),18rem)] overflow-y-auto rounded-lg border border-neutral-200 bg-white p-1 shadow-lg">
        <p v-if="!results.length" class="px-3 py-4 text-sm text-neutral-500" role="status">
          {{ error || (isLoading ? 'Đang tìm…' : 'Không tìm thấy kết quả nào.') }}
        </p>
        <ComboboxGroup v-for="group in groups" :key="group.type">
          <ComboboxLabel class="px-2.5 pb-1 pt-2 text-xs font-medium text-neutral-500">{{ group.label }}</ComboboxLabel>
          <ComboboxItem v-for="result in group.results" :key="result.id" :value="`${result.type}-${result.id}`"
            :text-value="result.title"
            class="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm outline-none data-[highlighted]:bg-neutral-100"
            @select.prevent="open(result)">
            <UserAvatar v-if="result.type !== 'MEETING'" size="sm" :name="result.title" :src="result.avatar" />
            <span v-else class="flex size-7 shrink-0 items-center justify-center rounded-full bg-neutral-100">
              <Video class="size-4 text-neutral-500" aria-hidden="true" />
            </span>
            <span class="min-w-0">
              <span class="block truncate">{{ result.title }}</span>
              <span class="block truncate text-xs text-neutral-500">{{ result.subtitle }}</span>
            </span>
          </ComboboxItem>
        </ComboboxGroup>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import { useEventListener } from '@vueuse/core';
import {
  ComboboxAnchor, ComboboxContent, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxLabel, ComboboxPortal,
  ComboboxRoot,
} from 'reka-ui';
import { Search, Video } from 'lucide-vue-next';

import { searchApi } from '@/apis/search';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { useRemoteSearch } from '@/composables/useRemoteSearch';
import type { ISearchResult } from '@/interfaces/search';

const MIN_LENGTH = 2;
const TYPES = [
  { type: 'USER', label: 'Người dùng', path: '/users' },
  { type: 'GROUP', label: 'Nhóm học', path: '/groups' },
  { type: 'MEETING', label: 'Cuộc họp', path: '/meetings' },
] as const;

const router = useRouter();
const input = useTemplateRef<{ $el: HTMLInputElement }>('input');
const isOpen = ref(false);
const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
const shortcut = isMac ? '⌘ K' : 'Ctrl K';

const { keyword, results, isLoading, error } = useRemoteSearch<ISearchResult>(
  async (q) => (await searchApi(q)).data, MIN_LENGTH);

const groups = computed(() => TYPES
  .map((item) => ({ ...item, results: results.value.filter((result) => result.type === item.type) }))
  .filter((group) => group.results.length));

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if ((isMac ? event.metaKey : event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    input.value?.$el.focus();
    input.value?.$el.select();
    isOpen.value = true;
  }
});

const open = (result: ISearchResult) => {
  const path = TYPES.find((item) => item.type === result.type)?.path;
  isOpen.value = false;
  keyword.value = '';
  input.value?.$el.blur();
  router.push(`${path}/${result.id}`);
};
</script>
