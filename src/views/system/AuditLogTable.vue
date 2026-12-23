<template>
  <DataTable :list="list" :columns="COLUMNS" emptyText="Chưa có thao tác nào.">
    <template #cell-createdAt="{ row }">
      <span class="whitespace-nowrap">{{ formatDateTime(row.createdAt) }}</span>
    </template>
    <template #cell-action="{ row }">
      <span class="break-words"><strong class="font-medium">{{ row.accountName }}</strong> {{ sentenceOf(row) }}</span>
    </template>
    <template #cell-detail="{ row }"><span class="break-words">{{ row.detail ?? '—' }}</span></template>
  </DataTable>
</template>

<script setup lang="ts">
import { findAuditLogsApi } from '@/apis/auditLogs';
import DataTable from '@/components/common/DataTable.vue';
import { useListQuery } from '@/composables/useListQuery';
import { AUDIT_ACTION_LABELS, AUDIT_TARGET_LABELS } from '@/configs/auditLabels';
import type { AuditTarget, IAuditLog } from '@/interfaces/auditLogs';
import type { IColumn } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';

const COLUMNS: IColumn[] = [
  { key: 'createdAt', label: 'Thời gian' },
  { key: 'action', label: 'Thao tác' },
  { key: 'detail', label: 'Chi tiết', class: 'max-w-sm' },
];

// What was done to one thing. Give it a key: it belongs to that thing
const props = defineProps<{ targetType: AuditTarget; targetId: number }>();

const sentenceOf = ({ action, targetType, targetLabel }: IAuditLog) =>
  ['đã', AUDIT_ACTION_LABELS[action], AUDIT_TARGET_LABELS[targetType], targetLabel].filter(Boolean).join(' ');

const list = useListQuery({
  fetcher: (params) => findAuditLogsApi({ ...params, targetType: props.targetType, targetId: props.targetId }),
});
</script>
