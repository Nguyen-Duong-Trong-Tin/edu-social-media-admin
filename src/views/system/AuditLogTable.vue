<template>
  <DataTable :list="list" :columns="COLUMNS" :onRowClick="(row) => { opened = row; }" emptyText="Chưa có thao tác nào.">
    <template v-if="!targetType" #filters>
      <RemoteFilter v-if="can(PERMISSIONS.VIEW_ACCOUNTS)" placeholder="Mọi người làm" :search="searchAccounts"
        :findLabel="findAccountLabel" :modelValue="list.filters.accountId"
        @update:modelValue="list.setFilter('accountId', $event)" />
      <FilterSelect label="Hành động" :options="ACTION_OPTIONS" :modelValue="list.filters.action"
        @update:modelValue="list.setFilter('action', $event)" />
      <FilterSelect label="Loại đối tượng" :options="TARGET_OPTIONS" :modelValue="list.filters.targetType"
        @update:modelValue="list.setFilter('targetType', $event)" />
      <DateRangeFilter label="Ngày" :from="list.filters.from" :to="list.filters.to"
        @update:from="list.setFilter('from', $event)" @update:to="list.setFilter('to', $event)" />
    </template>
    <template #cell-createdAt="{ row }">
      <span class="whitespace-nowrap">{{ formatDateTime(row.createdAt) }}</span>
    </template>
    <template #cell-action="{ row }">
      <button type="button" class="line-clamp-2 text-left hover:underline" @click="opened = row">
        <AuditSentence :log="row" />
      </button>
    </template>
  </DataTable>

  <SidePanel :open="!!opened" title="Chi tiết thao tác" @update:open="opened = null">
    <div v-if="opened" class="flex flex-col gap-5 text-sm">
      <p class="text-base text-neutral-700"><AuditSentence :log="opened" /></p>
      <dl class="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-3">
        <template v-for="fact in factsOf(opened)" :key="fact.label">
          <dt class="text-neutral-500">{{ fact.label }}</dt>
          <dd class="whitespace-pre-line break-words text-neutral-900">{{ fact.value }}</dd>
        </template>
      </dl>
      <router-link v-if="linkOf(opened)" :to="linkOf(opened)!" class="font-medium text-primary hover:underline">
        Mở {{ AUDIT_TARGET_LABELS[opened.targetType] }} này
      </router-link>
    </div>
  </SidePanel>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { findAuditLogsApi } from '@/apis/auditLogs';
import DataTable from '@/components/common/DataTable.vue';
import DateRangeFilter from '@/components/common/DateRangeFilter.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import RemoteFilter from '@/components/common/RemoteFilter.vue';
import SidePanel from '@/components/common/SidePanel.vue';
import { useAccount } from '@/composables/useAccount';
import { useListQuery } from '@/composables/useListQuery';
import { AUDIT_ACTION_LABELS, AUDIT_TARGET_LABELS } from '@/configs/auditLabels';
import type { AuditTarget, IAuditLog } from '@/interfaces/auditLogs';
import type { IColumn, IOption } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import { findAccountLabel, searchAccounts } from '@/utils/remoteOptions';
import AuditSentence from './AuditSentence.vue';

const COLUMNS: IColumn[] = [
  { key: 'createdAt', label: 'Thời gian', class: 'w-40' },
  { key: 'action', label: 'Thao tác' },
];

const toOptions = (all: string, labels: Record<string, string>): IOption[] => [
  { value: '', label: all },
  // "đổi vai trò của" -> "Đổi vai trò"
  ...Object.entries(labels).map(([value, label]) =>
    ({ value, label: (label.charAt(0).toUpperCase() + label.slice(1)).replace(/ (của|về)$/, '') })),
];
const ACTION_OPTIONS = toOptions('Mọi hành động', AUDIT_ACTION_LABELS);
const TARGET_OPTIONS = toOptions('Mọi đối tượng', AUDIT_TARGET_LABELS);

// Everything that was done, or what was done to one thing. Then give it a key: it belongs to that thing
const props = defineProps<{ targetType?: AuditTarget; targetId?: number }>();

const { can } = useAccount();
const list = useListQuery({
  fetcher: (params) => findAuditLogsApi({
    ...params, ...(props.targetType ? { targetType: props.targetType, targetId: props.targetId } : {}),
  }),
  filters: { accountId: '', action: '', targetType: '', from: '', to: '' },
});

const opened = ref<IAuditLog | null>(null);
const factsOf = (log: IAuditLog) => [
  { label: 'Thời gian', value: formatDateTime(log.createdAt) },
  { label: 'Người làm', value: log.accountName },
  { label: 'Loại đối tượng', value: AUDIT_TARGET_LABELS[log.targetType] },
  { label: 'Đối tượng', value: log.targetLabel ?? '—' },
  { label: 'Mã', value: log.targetId === null ? '—' : `#${log.targetId}` },
  { label: 'Địa chỉ IP', value: log.ip ?? '—' },
];

// What was deleted, or is not a page of its own, has no link
const linkOf = ({ action, targetType, targetId }: IAuditLog) => {
  if (targetId === null || action === 'DELETE') return null;
  if ((targetType === 'USER' || targetType === 'GROUP_MEMBER') && can(PERMISSIONS.VIEW_USERS)) return `/users/${targetId}`;
  if (targetType === 'GROUP' && can(PERMISSIONS.VIEW_GROUPS)) return `/groups/${targetId}`;
  if (targetType === 'MEETING' && can(PERMISSIONS.VIEW_MEETINGS)) return `/meetings/${targetId}`;
  return null;
};
</script>
