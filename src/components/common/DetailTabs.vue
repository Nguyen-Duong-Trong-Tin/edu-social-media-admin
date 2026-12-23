<template>
  <div class="flex flex-col gap-4">
    <div role="tablist" class="flex gap-1 overflow-x-auto border-b border-neutral-200" @keydown="onKeydown">
      <button v-for="tab in visibleTabs" :id="`${id}-${tab.key}`" :key="tab.key" role="tab" type="button"
        :aria-selected="tab.key === active" :aria-controls="`${id}-panel`" :tabindex="tab.key === active ? 0 : -1"
        class="-mb-px flex items-center gap-1.5 whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors"
        :class="tab.key === active ? 'border-primary text-primary' : 'border-transparent text-neutral-500 hover:text-neutral-900'"
        @click="open(tab.key)">
        {{ tab.label }}
        <span v-if="tab.count !== undefined && tab.count !== null"
          class="rounded-full bg-neutral-100 px-1.5 text-xs text-neutral-600">{{ tab.count.toLocaleString('vi-VN')
          }}</span>
      </button>
    </div>
    <div :id="`${id}-panel`" role="tabpanel" :aria-labelledby="`${id}-${active}`" class="min-w-0">
      <slot :name="active" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, useId } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAccount } from '@/composables/useAccount';
import type { ITab } from '@/interfaces/ui';

// Only the open tab is rendered, by the slot with its key
const props = defineProps<{ tabs: ITab[] }>();

const id = useId();
const route = useRoute();
const router = useRouter();
const { canAny } = useAccount();

const visibleTabs = computed(() => props.tabs.filter((tab) => canAny(tab.permissions)));
const active = computed(() =>
  (visibleTabs.value.find((tab) => tab.key === route.query.tab) ?? visibleTabs.value[0])?.key ?? '');

// The search and the page of one tab mean nothing in another
const open = (key: string) => {
  if (key !== active.value) router.push({ path: route.path, query: { tab: key } });
};

const onKeydown = async (event: KeyboardEvent) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const tabs = visibleTabs.value;
  const index = tabs.findIndex((tab) => tab.key === active.value);
  const next = tabs[(index + step + tabs.length) % tabs.length];
  if (!next) return;
  open(next.key);
  await nextTick();
  document.getElementById(`${id}-${next.key}`)?.focus();
};
</script>
