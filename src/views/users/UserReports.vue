<template>
  <DataTable :list="list" :columns="COLUMNS" emptyText="Không có báo cáo nào."
    :rowKey="(row) => `${row.targetType}-${row.targetId}`">
    <template #filters>
      <FilterSelect label="Trạng thái" :options="STATUSES" :modelValue="list.filters.status"
        @update:modelValue="list.setFilter('status', $event)" />
    </template>
    <template #cell-targetLabel="{ row }">
      <router-link :to="reportPath(row)" class="line-clamp-2 break-words font-medium text-neutral-900 hover:underline">
        {{ row.targetLabel || 'Nội dung không còn' }}
      </router-link>
    </template>
    <template #cell-targetType="{ row }">{{ TARGET_LABELS[row.targetType] }}</template>
    <template #cell-topReason="{ row }">{{ REASON_LABELS[row.topReason] }}</template>
    <template #cell-lastReportedAt="{ row }">{{ formatDateTime(row.lastReportedAt) }}</template>
  </DataTable>
</template>

<script setup lang="ts">
import { findReportsApi } from '@/apis/reports';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import { useListQuery } from '@/composables/useListQuery';
import type { IColumn } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import { REASON_LABELS, reportPath, STATUS_LABELS, TARGET_LABELS } from '@/views/reports/constants';

const COLUMNS: IColumn[] = [
  { key: 'targetLabel', label: 'Nội dung', class: 'max-w-sm' },
  { key: 'targetType', label: 'Loại' },
  { key: 'reportCount', label: 'Số báo cáo' },
  { key: 'topReason', label: 'Lý do nhiều nhất' },
  { key: 'lastReportedAt', label: 'Gần nhất' },
];
const STATUSES = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }));

// About the user and everything they posted. Give it a key: it belongs to one user
const props = defineProps<{ userId: number }>();

const list = useListQuery({
  fetcher: (params) => findReportsApi({ ...params, ownerId: props.userId }),
  filters: { status: 'OPEN' },
});
</script>
