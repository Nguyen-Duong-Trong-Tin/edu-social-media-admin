<template>
  <BaseDialog :open="open" :title="title" :description="description" :wide="wide" :busy="isSaving"
    keep-on-outside-click @update:open="emit('update:open', $event)">
    <form class="flex min-h-0 flex-col" @submit.prevent="submit">
      <div class="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 py-4">
        <slot />
        <ul v-if="errors.length" role="alert" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>
      <div class="flex justify-end gap-2 border-t border-neutral-100 px-6 py-4">
        <Button type="button" variant="outline" :disabled="isSaving" @click="emit('update:open', false)">Huỷ</Button>
        <Button type="submit" :disabled="isSaving || disabled"
          :class="dangerous ? 'bg-red-600 text-white hover:bg-red-700' : ''">
          <LoaderCircle v-if="isSaving" class="size-4 animate-spin" aria-hidden="true" />
          {{ submitText }}
        </Button>
      </div>
    </form>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { LoaderCircle } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';
import { getErrorMessages } from '@/utils/errorMessage';
import BaseDialog from './BaseDialog.vue';

const props = withDefaults(defineProps<{
  open: boolean;
  title: string;
  description?: string;
  submitText?: string;
  wide?: boolean;
  disabled?: boolean;
  dangerous?: boolean;
  // Closes the dialog when it is done, and shows what went wrong otherwise
  action: () => Promise<unknown>;
}>(), { submitText: 'Lưu', description: undefined });
const emit = defineEmits<{ 'update:open': [open: boolean] }>();

const isSaving = ref(false);
const errors = ref<string[]>([]);

watch(() => props.open, () => { errors.value = []; });

const submit = async () => {
  if (isSaving.value) return;
  isSaving.value = true;
  errors.value = [];
  try {
    await props.action();
    emit('update:open', false);
  } catch (error) {
    // An Error thrown by the form itself already says it in Vietnamese
    errors.value = error instanceof FormError ? [error.message] : getErrorMessages(error);
  } finally {
    isSaving.value = false;
  }
};
</script>

<script lang="ts">
// Thrown by the action of a form that finds a mistake before asking the server
export class FormError extends Error {}
</script>
