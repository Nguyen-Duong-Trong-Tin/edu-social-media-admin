<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-neutral-950/50" />
      <DialogContent :class="[
        'fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl bg-white shadow-xl outline-none',
        wide ? 'max-w-3xl' : 'max-w-lg',
      ]" :aria-describedby="description ? undefined : ''" @interact-outside="onInteractOutside"
        @escape-key-down="busy && $event.preventDefault()">
        <div class="flex items-start justify-between gap-4 px-6 pt-5">
          <div class="min-w-0">
            <DialogTitle class="text-lg font-semibold text-neutral-900 break-words">{{ title }}</DialogTitle>
            <DialogDescription v-if="description" class="mt-1 text-sm text-neutral-600 break-words">
              {{ description }}
            </DialogDescription>
          </div>
          <DialogClose as-child>
            <Button variant="ghost" size="icon" class="-mr-2 size-8 text-neutral-500" aria-label="Đóng" :disabled="busy">
              <X class="size-4" />
            </Button>
          </DialogClose>
        </div>
        <slot />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import {
  DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle,
} from 'reka-ui';
import { X } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';

const props = defineProps<{
  open: boolean;
  title: string;
  description?: string;
  wide?: boolean;
  // Something is being saved: it cannot be closed
  busy?: boolean;
  // A click beside the dialog does not throw away what was typed
  keepOnOutsideClick?: boolean;
}>();
const emit = defineEmits<{ 'update:open': [open: boolean] }>();

const onInteractOutside = (event: Event) => {
  if (props.busy || props.keepOnOutsideClick) event.preventDefault();
};
</script>
