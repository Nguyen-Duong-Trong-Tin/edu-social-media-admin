<template>
  <div v-if="$slots.default" class="inline-block cursor-pointer" @click.stop="setOpen(true)">
    <slot />
  </div>

  <AlertDialogRoot :open="isShown" @update:open="setOpen">
    <AlertDialogPortal>
      <AlertDialogOverlay class="fixed inset-0 z-50 bg-neutral-950/50" />
      <AlertDialogContent
        class="fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-xl bg-white p-6 shadow-xl outline-none"
        @escape-key-down="isBusy && $event.preventDefault()">
        <div>
          <AlertDialogTitle class="text-lg font-semibold text-neutral-900 break-words">{{ title }}</AlertDialogTitle>
          <AlertDialogDescription class="mt-1 text-sm text-neutral-600 break-words">
            {{ description }}
          </AlertDialogDescription>
        </div>

        <slot name="fields" />

        <FormField v-if="reasonLabel" v-slot="{ id }" :label="reasonLabel" :hint="reasonHint" :required="requireReason">
          <Textarea :id="id" v-model="reason" maxlength="500" rows="3" />
        </FormField>

        <ul v-if="errors.length" role="alert" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>

        <div class="flex justify-end gap-2">
          <Button variant="outline" :disabled="isBusy" @click.stop="setOpen(false)">Huỷ</Button>
          <Button :class="dangerous ? 'bg-red-600 text-white hover:bg-red-700' : ''"
            :disabled="isBusy || (requireReason && !reason.trim())" @click.stop="confirm">
            <LoaderCircle v-if="isBusy" class="size-4 animate-spin" aria-hidden="true" />
            {{ confirmText }}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  AlertDialogContent, AlertDialogDescription, AlertDialogOverlay, AlertDialogPortal, AlertDialogRoot, AlertDialogTitle,
} from 'reka-ui';
import { LoaderCircle } from 'lucide-vue-next';

import FormField from '@/components/common/FormField.vue';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getErrorMessages } from '@/utils/errorMessage';

// Opened by its default slot, or by v-model:open
const props = withDefaults(defineProps<{
  open?: boolean;
  title?: string;
  // What happens then, and whether it can be undone
  description?: string;
  confirmText?: string;
  dangerous?: boolean;
  // Asks for a reason under this label
  reasonLabel?: string;
  reasonHint?: string;
  requireReason?: boolean;
  // Without it the dialog closes at once and emits "confirm"
  action?: (reason: string) => Promise<unknown>;
}>(), {
  open: undefined,
  title: 'Bạn có chắc không?',
  description: 'Thao tác này không hoàn tác được.',
  confirmText: 'Xoá',
  dangerous: true,
  reasonLabel: '',
  reasonHint: '',
  action: undefined,
});
const emit = defineEmits<{ confirm: [reason: string]; 'update:open': [open: boolean] }>();

const isOpenInside = ref(false);
const isBusy = ref(false);
const reason = ref('');
const errors = ref<string[]>([]);

const isShown = computed(() => props.open ?? isOpenInside.value);

const setOpen = (open: boolean) => {
  if (isBusy.value) return;
  isOpenInside.value = open;
  emit('update:open', open);
};

watch(isShown, () => {
  reason.value = '';
  errors.value = [];
});

const confirm = async () => {
  if (isBusy.value) return;
  const text = reason.value.trim();
  if (!props.action) {
    setOpen(false);
    emit('confirm', text);
    return;
  }

  isBusy.value = true;
  errors.value = [];
  try {
    await props.action(text);
    isBusy.value = false;
    setOpen(false);
  } catch (error) {
    errors.value = getErrorMessages(error);
  } finally {
    isBusy.value = false;
  }
};
</script>
