<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên, nội dung"
    emptyText="Thùng rác không có mục nào thuộc loại này.">
    <template #filters>
      <FilterSelect label="Loại" :options="TYPE_OPTIONS" :modelValue="list.filters.type"
        @update:modelValue="list.setFilter('type', $event)" />
    </template>
    <template #cell-label="{ row }">
      <span class="line-clamp-2 break-words font-medium text-neutral-900">{{ row.label || '(Không có chữ)' }}</span>
    </template>
    <template #cell-deletedAt="{ row }">
      <span class="whitespace-nowrap">{{ formatDateTime(row.deletedAt) }}</span>
    </template>
    <template #actionsCell="{ row }">
      <Button variant="outline" size="sm" :aria-label="`Khôi phục ${row.label ?? ''}`" @click="askRestore(row)">
        <RotateCcw class="size-4" aria-hidden="true" /> Khôi phục
      </Button>
    </template>
  </DataTable>
  <ConfirmDialog v-model:open="isOpen" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { RotateCcw } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { findTrashApi, restoreTrashItemApi } from '@/apis/trash';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import { Button } from '@/components/ui/button';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import { TRASH_TYPE_LABELS } from '@/configs/trashLabels';
import type { ITrashItem } from '@/interfaces/trash';
import type { IColumn } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';

const COLUMNS: IColumn[] = [
  { key: 'label', label: 'Mục', class: 'min-w-48 max-w-lg' },
  { key: 'deletedByName', label: 'Người xoá' },
  { key: 'deletedAt', label: 'Xoá lúc' },
];
const TYPE_OPTIONS = Object.entries(TRASH_TYPE_LABELS).map(([value, label]) => ({ value, label }));

const list = useListQuery({ fetcher: findTrashApi, filters: { type: 'USER' } });

const { isOpen, confirmation, ask } = useConfirmation();
const askRestore = (item: ITrashItem) => ask({
  title: `Khôi phục ${TRASH_TYPE_LABELS[item.type].toLowerCase()} này?`,
  description: item.type === 'USER'
    ? `${item.label} đăng nhập lại được bằng mật khẩu cũ.`
    : 'Mục này hiện lại như trước khi bị xoá.',
  confirmText: 'Khôi phục',
  dangerous: false,
  action: async () => {
    await restoreTrashItemApi(item.type, item.id);
    toast.success('Đã khôi phục');
    list.reload();
  },
});
</script>
