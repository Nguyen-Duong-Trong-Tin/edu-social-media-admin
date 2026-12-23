<template>
  <DropdownMenuRoot v-if="visibleActions.length" :modal="false">
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="icon" class="size-8 text-neutral-500" :aria-label="label">
        <Ellipsis class="size-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent align="end" :side-offset="4"
        class="z-40 min-w-44 rounded-lg border border-neutral-200 bg-white p-1 shadow-lg">
        <DropdownMenuItem v-for="action in visibleActions" :key="action.label"
          class="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none cursor-pointer data-[highlighted]:bg-neutral-100"
          :class="action.isDangerous ? 'text-red-600' : 'text-neutral-800'" @select="action.onSelect">
          <component :is="action.icon" v-if="action.icon" class="size-4" aria-hidden="true" />
          {{ action.label }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger,
} from 'reka-ui';
import { Ellipsis } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import type { IRowAction } from '@/interfaces/ui';

const props = withDefaults(defineProps<{ actions: IRowAction[]; label?: string }>(), { label: 'Thao tác khác' });

const { can } = useAccount();
const visibleActions = computed(() =>
  props.actions.filter((action) => !action.isHidden && (!action.permission || can(action.permission))));
</script>
