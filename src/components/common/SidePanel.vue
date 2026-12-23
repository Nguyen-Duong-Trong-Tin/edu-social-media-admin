<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-40 bg-neutral-950/40" />
      <DialogContent aria-describedby=""
        class="fixed inset-y-0 right-0 z-40 flex w-full flex-col bg-white shadow-xl outline-none"
        :class="wide ? 'max-w-3xl' : 'max-w-lg'">
        <div class="flex items-start justify-between gap-4 border-b border-neutral-100 px-5 py-4">
          <DialogTitle class="min-w-0 break-words text-lg font-semibold text-neutral-900">{{ title }}</DialogTitle>
          <DialogClose as-child>
            <Button variant="ghost" size="icon" class="-mr-2 size-8 text-neutral-500" aria-label="Đóng">
              <X class="size-4" />
            </Button>
          </DialogClose>
        </div>
        <div class="min-h-0 flex-1 overflow-y-auto p-5"><slot /></div>
        <div v-if="$slots.footer" class="flex flex-wrap justify-end gap-2 border-t border-neutral-100 px-5 py-4">
          <slot name="footer" />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { X } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';

// Details of a row, beside its list. Dialogs open above it
defineProps<{ open: boolean; title: string; wide?: boolean }>();
const emit = defineEmits<{ 'update:open': [open: boolean] }>();
</script>
