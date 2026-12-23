<template>
  <BaseDialog v-model:open="isOpen" :title="title" description="Các dòng sau chưa xử lý được:">
    <ul class="min-h-0 divide-y divide-neutral-100 overflow-y-auto px-6 py-4 text-sm">
      <li v-for="row in rows" :key="row.id" class="flex flex-col py-2">
        <span class="font-medium text-neutral-900 break-words">{{ row.label }}</span>
        <span class="text-red-700">{{ row.error }}</span>
      </li>
    </ul>
    <div class="flex justify-end border-t border-neutral-100 px-6 py-4">
      <Button variant="outline" @click="isOpen = false">Đóng</Button>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { toast } from 'vue-sonner';

import { Button } from '@/components/ui/button';
import type { IBulkResult } from '@/interfaces';
import { translateErrorCode } from '@/utils/errorMessage';
import BaseDialog from './BaseDialog.vue';

const isOpen = ref(false);
const title = ref('');
const rows = ref<{ id: number; label: string; error: string }[]>([]);

// "Đã khoá 9/10". Opens only when some rows failed
const show = (verb: string, { succeeded, failed }: IBulkResult, labelOf: (id: number) => string | undefined) => {
  title.value = `Đã ${verb} ${succeeded}/${succeeded + failed.length}`;
  if (!failed.length) {
    toast.success(title.value);
    return;
  }
  rows.value = failed.map(({ id, error }) => ({ id, label: labelOf(id) ?? `#${id}`, error: translateErrorCode(error) }));
  isOpen.value = true;
};
defineExpose({ show });
</script>
