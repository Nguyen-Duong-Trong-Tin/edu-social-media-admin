<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Báo cáo" description="Mỗi dòng là một nội dung, gồm mọi báo cáo về nội dung đó." />
    <DataTable :list="list" :columns="COLUMNS" emptyText="Không có báo cáo nào."
      :rowKey="(row) => `${row.targetType}-${row.targetId}`">
      <template #filters>
        <FilterSelect label="Trạng thái" :options="STATUS_OPTIONS" :modelValue="list.filters.status"
          @update:modelValue="list.setFilter('status', $event)" />
        <FilterSelect label="Loại nội dung" :options="TARGET_OPTIONS" :modelValue="list.filters.targetType"
          @update:modelValue="list.setFilter('targetType', $event)" />
      </template>
      <template #cell-targetType="{ row }">{{ TARGET_LABELS[row.targetType] }}</template>
      <template #cell-topReason="{ row }">{{ REASON_LABELS[row.topReason] }}</template>
      <template #cell-owner="{ row }">{{ row.owner?.fullName ?? '—' }}</template>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { findReportsApi } from '@/apis/reports';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import { useListQuery } from '@/composables/useListQuery';
import type { IColumn, IOption } from '@/interfaces/ui';
import { REASON_LABELS, STATUS_LABELS, TARGET_LABELS } from './constants';

const COLUMNS: IColumn[] = [
  { key: 'targetLabel', label: 'Nội dung' },
  { key: 'targetType', label: 'Loại' },
  { key: 'owner', label: 'Người đăng' },
  { key: 'reportCount', label: 'Số báo cáo' },
  { key: 'topReason', label: 'Lý do nhiều nhất' },
];
const toOptions = (labels: Record<string, string>): IOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));
const STATUS_OPTIONS = toOptions(STATUS_LABELS);
const TARGET_OPTIONS = [{ value: '', label: 'Mọi loại' }, ...toOptions(TARGET_LABELS)];

const list = useListQuery({ fetcher: findReportsApi, filters: { status: 'OPEN', targetType: '' } });
</script>
