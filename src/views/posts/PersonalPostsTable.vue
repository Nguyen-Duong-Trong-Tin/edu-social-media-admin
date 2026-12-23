<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm trong nội dung" emptyText="Chưa có bài viết nào.">
    <template #filters>
      <FilterSelect label="Trạng thái" :options="STATUSES" :modelValue="list.filters.isActive"
        @update:modelValue="list.setFilter('isActive', $event)" />
      <FilterSelect label="Phạm vi xem" :options="VISIBILITIES" :modelValue="list.filters.status"
        @update:modelValue="list.setFilter('status', $event)" />
    </template>
    <template #cell-content="{ row }"><PostSummary :text="row.content" :images="row.images" /></template>
    <template #cell-status="{ row }">{{ VISIBILITY_LABELS[row.status] }}</template>
    <template #cell-createdAt="{ row }">{{ formatDateTime(row.createdAt) }}</template>
    <template #cell-isActive="{ row }"><StatusBadge :status="row.isActive ? 'active' : 'hidden'" /></template>
  </DataTable>
</template>

<script setup lang="ts">
import { findUserArticlesApi } from '@/apis/userArticles';
import DataTable from '@/components/common/DataTable.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { useListQuery } from '@/composables/useListQuery';
import { VISIBILITY_LABELS } from '@/configs/postLabels';
import type { IColumn } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import PostSummary from './PostSummary.vue';

const COLUMNS: IColumn[] = [
  { key: 'content', label: 'Bài viết', class: 'max-w-md' },
  { key: 'status', label: 'Phạm vi xem' },
  { key: 'createdAt', label: 'Đăng lúc', sortBy: 'createdAt' },
  { key: 'isActive', label: 'Trạng thái' },
];
const STATUSES = [
  { value: '', label: 'Mọi trạng thái' },
  { value: 'true', label: 'Hoạt động' },
  { value: 'false', label: 'Đang ẩn' },
];
const VISIBILITIES = [
  { value: '', label: 'Mọi phạm vi' },
  ...Object.entries(VISIBILITY_LABELS).map(([value, label]) => ({ value, label })),
];

// Give it a key: it belongs to one user
const props = defineProps<{ userId: number }>();

const list = useListQuery({
  fetcher: ({ keyword, ...params }) => findUserArticlesApi({ ...params, content: keyword, userId: props.userId }),
  filters: { isActive: '', status: '' },
  sort: 'createdAt,desc',
});
</script>
