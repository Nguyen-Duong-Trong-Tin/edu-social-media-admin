<template>
  <DataTable :list="list" :columns="COLUMNS" searchPlaceholder="Tìm theo tên người nộp" emptyText="Chưa có ai nộp bài.">
    <template #cell-user="{ row }">
      <span class="block truncate font-medium text-neutral-900">{{ row.userFullName }}</span>
      <span class="block truncate text-neutral-500">{{ row.name }}</span>
    </template>
    <template #cell-createdAt="{ row }">
      <span class="mr-2 whitespace-nowrap">{{ formatDateTime(row.createdAt) }}</span>
      <StatusBadge v-if="isLate(row)" status="danger" text="Nộp trễ" />
    </template>
    <template #cell-score="{ row }">{{ row.score === null ? 'Chưa chấm' : row.score.toLocaleString('vi-VN') }}</template>
  </DataTable>
</template>

<script setup lang="ts">
import { findTaskSubmissionsApi } from '@/apis/groups';
import DataTable from '@/components/common/DataTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { useListQuery } from '@/composables/useListQuery';
import type { IGroupTask, ITaskSubmission } from '@/interfaces/groups';
import type { IColumn } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';

const COLUMNS: IColumn[] = [
  { key: 'user', label: 'Người nộp', class: 'max-w-52' },
  { key: 'createdAt', label: 'Nộp lúc', sortBy: 'createdAt' },
  { key: 'score', label: 'Điểm' },
];

// Give it a key: it belongs to one task
const props = defineProps<{ task: IGroupTask }>();

const list = useListQuery({
  fetcher: (params) => findTaskSubmissionsApi({ ...params, groupTaskId: props.task.id }),
  sort: 'createdAt,desc',
  isLocal: true,
});

const isLate = ({ status, createdAt }: ITaskSubmission) =>
  status === 'LATE' || (!!props.task.deadline && createdAt > props.task.deadline);
</script>
