<template>
  <DataTable :list="list" :columns="columns" searchPlaceholder="Tìm theo tên, mã phòng" emptyText="Chưa có cuộc họp nào.">
    <template #filters>
      <RemoteFilter v-if="!groupId && can(PERMISSIONS.VIEW_GROUPS)" placeholder="Mọi nhóm" :search="searchGroups"
        :findLabel="findGroupLabel" :modelValue="list.filters.groupId"
        @update:modelValue="list.setFilter('groupId', $event)" />
      <FilterSelect label="Trạng thái" :options="LIVE_OPTIONS" :modelValue="list.filters.live"
        @update:modelValue="list.setFilter('live', $event)" />
      <DateRangeFilter label="Tạo" :from="list.filters.from" :to="list.filters.to"
        @update:from="list.setFilter('from', $event)" @update:to="list.setFilter('to', $event)" />
    </template>
    <template #cell-title="{ row }">
      <router-link :to="`/meetings/${row.id}`" class="block truncate font-medium text-neutral-900 hover:underline">
        {{ row.title }}
      </router-link>
      <span class="font-mono text-xs text-neutral-500">{{ row.code }}</span>
    </template>
    <template #cell-groupName="{ row }"><span class="block truncate">{{ row.groupName ?? '—' }}</span></template>
    <template #cell-scheduledStartAt="{ row }">
      <span class="whitespace-nowrap">{{ formatDateTime(row.scheduledStartAt) }}</span>
    </template>
    <template #cell-live="{ row }"><MeetingStatusBadge :live="row.live" /></template>
    <template #cell-sessionCount="{ row }">{{ formatNumber(row.sessionCount) }}</template>
    <template #cell-lastSessionAt="{ row }">
      <span class="whitespace-nowrap">{{ formatDateTime(row.lastSessionAt) }}</span>
    </template>
    <template #actionsCell="{ row }">
      <RowActions :label="`Thao tác với ${row.title}`" :actions="actionsOf(row)" />
    </template>
  </DataTable>
  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { Eye, PhoneOff, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { deleteMeetingApi, endMeetingApi, findMeetingsApi } from '@/apis/meetings';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import DateRangeFilter from '@/components/common/DateRangeFilter.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import RemoteFilter from '@/components/common/RemoteFilter.vue';
import RowActions from '@/components/common/RowActions.vue';
import { useAccount } from '@/composables/useAccount';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import type { IMeeting } from '@/interfaces/meetings';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { formatDateTime, formatNumber } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import { findGroupLabel, searchGroups } from '@/utils/remoteOptions';
import MeetingStatusBadge from './MeetingStatusBadge.vue';
import { DELETE_MEETING_DESCRIPTION, END_MEETING_DESCRIPTION } from './constants';

const LIVE_OPTIONS = [
  { value: '', label: 'Mọi trạng thái' },
  { value: 'true', label: 'Đang họp' },
  { value: 'false', label: 'Không họp' },
];

// Of all groups, or of one
const props = defineProps<{ groupId?: number }>();
const emit = defineEmits<{ changed: [] }>();

const router = useRouter();
const { can } = useAccount();

const columns = ([
  { key: 'title', label: 'Cuộc họp', class: 'min-w-40 max-w-64' },
  !props.groupId && { key: 'groupName', label: 'Nhóm', class: 'max-w-40' },
  { key: 'hostName', label: 'Chủ phòng' },
  { key: 'scheduledStartAt', label: 'Lịch' },
  { key: 'live', label: 'Trạng thái' },
  { key: 'sessionCount', label: 'Số buổi' },
  { key: 'lastSessionAt', label: 'Buổi gần nhất' },
] satisfies (IColumn | false)[]).filter((column) => column !== false);

const list = useListQuery({
  fetcher: (params) => findMeetingsApi({ ...params, ...(props.groupId ? { groupId: props.groupId } : {}) }),
  filters: { groupId: '', live: '', from: '', to: '' },
});

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
// Reloads after an error too: somebody else may have ended it
const actThen = async (action: Promise<unknown>, message: string) => {
  try {
    await action;
    toast.success(message);
    emit('changed');
  } finally {
    list.reload();
  }
};
const actionsOf = (meeting: IMeeting): IRowAction[] => [
  { label: 'Xem', icon: Eye, onSelect: () => router.push(`/meetings/${meeting.id}`) },
  {
    label: 'Kết thúc', icon: PhoneOff, permission: PERMISSIONS.EDIT_MEETINGS, isHidden: !meeting.live,
    onSelect: () => ask({
      title: `Kết thúc ${meeting.title}?`, description: END_MEETING_DESCRIPTION, confirmText: 'Kết thúc',
      dangerous: true, action: () => actThen(endMeetingApi(meeting.id), 'Đã kết thúc cuộc họp'),
    }),
  },
  {
    label: 'Xoá', icon: Trash2, permission: PERMISSIONS.DELETE_MEETINGS, isDangerous: true,
    onSelect: () => ask({
      title: `Xoá ${meeting.title}?`, description: DELETE_MEETING_DESCRIPTION, confirmText: 'Xoá',
      dangerous: true, action: () => actThen(deleteMeetingApi(meeting.id), 'Đã xoá cuộc họp'),
    }),
  },
];
</script>
