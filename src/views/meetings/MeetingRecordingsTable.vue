<template>
  <DataTable :list="list" :columns="columns" emptyText="Chưa có bản ghi nào.">
    <template v-if="!meetingCode" #filters>
      <input :value="list.filters.meetingCode" type="search" placeholder="Mã phòng, ví dụ abc-defg-hij"
        aria-label="Mã phòng"
        class="h-9 w-full rounded-md border border-input bg-white px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-64"
        @input="setCode(($event.target as HTMLInputElement).value.trim())" />
      <FilterSelect label="Trạng thái" :options="STATUS_OPTIONS" :modelValue="list.filters.status"
        @update:modelValue="list.setFilter('status', $event)" />
      <DateRangeFilter label="Ghi" :from="list.filters.from" :to="list.filters.to"
        @update:from="list.setFilter('from', $event)" @update:to="list.setFilter('to', $event)" />
    </template>
    <template #cell-meetingTitle="{ row }">
      <span class="block truncate font-medium text-neutral-900" :title="row.meetingTitle">{{ row.meetingTitle }}</span>
      <span class="font-mono text-xs text-neutral-500">{{ row.meetingCode }}</span>
    </template>
    <template #cell-sessionId="{ row }">#{{ row.sessionId }}</template>
    <template #cell-startedAt="{ row }">
      <span class="whitespace-nowrap">{{ formatDateTime(row.startedAt ?? row.createdAt) }}</span>
    </template>
    <template #cell-durationSeconds="{ row }">{{ formatDuration(row.durationSeconds) }}</template>
    <template #cell-sizeBytes="{ row }"><span class="whitespace-nowrap">{{ formatBytes(row.sizeBytes) }}</span></template>
    <template #cell-status="{ row }">
      <StatusBadge :status="STATUSES[row.status].tone" :text="STATUSES[row.status].label" />
    </template>
    <template #actionsCell="{ row }">
      <RowActions :label="`Thao tác với bản ghi ${row.meetingTitle}`" :actions="actionsOf(row)" />
    </template>
  </DataTable>

  <RecordingPlayerDialog v-if="playing" :recording="playing" @close="playing = null" />
  <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { Download, Play, Trash2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { deleteMeetingRecordingApi, findMeetingRecordingsApi, findPlaybackUrlApi } from '@/apis/meetingRecordings';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DataTable from '@/components/common/DataTable.vue';
import DateRangeFilter from '@/components/common/DateRangeFilter.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { useBusyAction } from '@/composables/useBusyAction';
import { useConfirmation } from '@/composables/useConfirmation';
import { useListQuery } from '@/composables/useListQuery';
import { SEARCH_DELAY_MS } from '@/composables/useRemoteSearch';
import type { IMeetingRecording, MeetingRecordingStatus } from '@/interfaces/meetingRecordings';
import type { IColumn, IRowAction } from '@/interfaces/ui';
import { downloadUrl } from '@/utils/download';
import { formatBytes, formatDateTime, formatDuration } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import RecordingPlayerDialog from './RecordingPlayerDialog.vue';

const STATUSES: Record<MeetingRecordingStatus, { label: string; tone: 'pending' | 'danger' | 'success' | 'neutral' }> = {
  STARTING: { label: 'Đang bắt đầu', tone: 'pending' },
  RECORDING: { label: 'Đang ghi', tone: 'danger' },
  READY: { label: 'Xem được', tone: 'success' },
  FAILED: { label: 'Bị lỗi', tone: 'neutral' },
};
const STATUS_OPTIONS = [
  { value: '', label: 'Mọi trạng thái' },
  ...Object.entries(STATUSES).map(([value, { label }]) => ({ value, label })),
];

const props = defineProps<{
  // Only the recordings of this meeting, without filters
  meetingCode?: string;
}>();

const columns = ([
  !props.meetingCode && { key: 'meetingTitle', label: 'Cuộc họp', class: 'min-w-40 max-w-56' },
  { key: 'sessionId', label: 'Buổi' },
  { key: 'startedAt', label: 'Bắt đầu' },
  { key: 'durationSeconds', label: 'Thời lượng' },
  { key: 'sizeBytes', label: 'Dung lượng' },
  { key: 'status', label: 'Trạng thái' },
  { key: 'startedByName', label: 'Người ghi' },
] satisfies (IColumn | false)[]).filter((column) => column !== false);

const list = useListQuery({
  fetcher: (params) =>
    findMeetingRecordingsApi({ ...params, ...(props.meetingCode ? { meetingCode: props.meetingCode } : {}) }),
  filters: { meetingCode: '', status: '', from: '', to: '' },
  isLocal: !!props.meetingCode,
});
const setCode = useDebounceFn((code: string) => list.setFilter('meetingCode', code), SEARCH_DELAY_MS);

const playing = ref<IMeetingRecording | null>(null);
const { run } = useBusyAction();
const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();

const actionsOf = ({ id, status }: IMeetingRecording): IRowAction[] => [
  {
    label: 'Xem', icon: Play, isHidden: status !== 'READY',
    onSelect: () => { playing.value = list.items.find((recording) => recording.id === id) ?? null; },
  },
  {
    label: 'Tải về', icon: Download, isHidden: status !== 'READY',
    onSelect: () => run(async () => downloadUrl((await findPlaybackUrlApi(id, true)).data.url)),
  },
  {
    label: 'Xoá', icon: Trash2, permission: PERMISSIONS.DELETE_RECORDINGS, isDangerous: true,
    isHidden: status !== 'READY' && status !== 'FAILED',
    onSelect: () => ask({
      title: 'Xoá bản ghi này?', description: 'Tệp video cũng bị xoá. Không khôi phục được.', confirmText: 'Xoá',
      dangerous: true,
      action: async () => {
        await deleteMeetingRecordingApi(id);
        toast.success('Đã xoá bản ghi');
        list.reload();
      },
    }),
  },
];
</script>
