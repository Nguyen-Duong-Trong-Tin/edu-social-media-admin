<template>
  <div class="flex flex-col gap-4">
    <StaticTable :rows="sessions" :columns="SESSION_COLUMNS" emptyText="Cuộc họp này chưa diễn ra buổi nào."
      :isSelected="(session) => session.id === selectedId" :onRowClick="(session) => select(session.id)">
      <template #cell-startedAt="{ row }">
        <span class="whitespace-nowrap">{{ formatDateTime(row.startedAt) }}</span>
      </template>
      <template #cell-endedAt="{ row }">
        <MeetingStatusBadge v-if="!row.endedAt" live />
        <span v-else class="whitespace-nowrap">{{ formatDateTime(row.endedAt) }}</span>
      </template>
      <template #cell-durationSeconds="{ row }">{{ formatDuration(row.durationSeconds) }}</template>
      <template #cell-details="{ row }">
        <Button variant="ghost" size="sm" class="text-primary" :aria-pressed="row.id === selectedId"
          @click.stop="select(row.id)">
          Điểm danh
        </Button>
      </template>
    </StaticTable>

    <section v-if="selected" class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-base font-semibold">Buổi {{ formatDateTime(selected.startedAt) }}</h2>
        <div class="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" @click="isChatShown = !isChatShown">
            <MessageSquare class="size-4" aria-hidden="true" /> {{ isChatShown ? 'Xem điểm danh' : 'Xem tin nhắn' }}
          </Button>
          <Button variant="outline" size="sm" :disabled="isBusy" @click="exportCsv">
            <Download class="size-4" aria-hidden="true" /> Xuất CSV
          </Button>
        </div>
      </div>

      <p v-if="isLoading" class="py-8 text-center text-sm text-neutral-500">Đang tải…</p>

      <ul v-else-if="isChatShown"
        class="flex max-h-96 flex-col gap-3 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
        <li v-for="message in messages" :key="message.id" class="text-sm">
          <div class="flex items-baseline gap-2">
            <span class="font-medium">{{ message.fullName }}</span>
            <span class="text-xs text-neutral-500">{{ formatDateTime(message.createdAt) }}</span>
            <StatusBadge v-if="message.deleted" status="danger" text="Đã xoá" />
          </div>
          <p class="whitespace-pre-line break-words text-neutral-700" :class="{ 'line-through': message.deleted }">
            {{ message.content }}
          </p>
        </li>
        <li v-if="!messages.length" class="py-8 text-center text-sm text-neutral-500">Không có tin nhắn nào.</li>
      </ul>

      <StaticTable v-else :rows="attendance" :columns="ATTENDANCE_COLUMNS" emptyText="Không ai vào buổi này.">
        <template #cell-fullName="{ row }"><span class="font-medium">{{ row.fullName }}</span></template>
        <template #cell-firstJoinedAt="{ row }">
          <span class="whitespace-nowrap">{{ formatDateTime(row.firstJoinedAt) }}</span>
        </template>
        <template #cell-lastLeftAt="{ row }">
          <span class="whitespace-nowrap">{{ row.lastLeftAt ? formatDateTime(row.lastLeftAt) : 'Đang trong phòng' }}</span>
        </template>
        <template #cell-totalSeconds="{ row }">{{ formatDuration(row.totalSeconds) }}</template>
      </StaticTable>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Download, MessageSquare } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { exportMeetingAttendanceApi, findMeetingAttendanceApi, findMeetingMessagesApi } from '@/apis/meetings';
import StaticTable from '@/components/common/StaticTable.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import { Button } from '@/components/ui/button';
import { useBusyAction } from '@/composables/useBusyAction';
import type { IMeeting, IMeetingAttendance, IMeetingMessage, IMeetingSession } from '@/interfaces/meetings';
import type { IColumn } from '@/interfaces/ui';
import { downloadBlob } from '@/utils/download';
import { getErrorMessage } from '@/utils/errorMessage';
import { formatDateTime, formatDuration } from '@/utils/format';
import MeetingStatusBadge from './MeetingStatusBadge.vue';

const SESSION_COLUMNS: IColumn[] = [
  { key: 'startedAt', label: 'Bắt đầu' },
  { key: 'endedAt', label: 'Kết thúc' },
  { key: 'durationSeconds', label: 'Thời lượng' },
  { key: 'startedByName', label: 'Người bắt đầu' },
  { key: 'participantCount', label: 'Số người', class: 'text-right' },
  { key: 'recordingCount', label: 'Bản ghi', class: 'text-right' },
  { key: 'details', label: 'Chi tiết', class: 'text-right' },
];
const ATTENDANCE_COLUMNS: IColumn[] = [
  { key: 'fullName', label: 'Họ tên' },
  { key: 'email', label: 'Email' },
  { key: 'firstJoinedAt', label: 'Vào lần đầu' },
  { key: 'lastLeftAt', label: 'Rời lần cuối' },
  { key: 'totalSeconds', label: 'Tổng thời gian' },
  { key: 'joinCount', label: 'Số lần vào', class: 'text-right' },
];

const props = defineProps<{
  meeting: IMeeting;
  sessions: IMeetingSession[];
}>();

const selectedId = ref<number | null>(null);
const attendance = ref<IMeetingAttendance[]>([]);
const messages = ref<IMeetingMessage[]>([]);
const isChatShown = ref(false);
const isLoading = ref(false);

const selected = computed(() => props.sessions.find((session) => session.id === selectedId.value));

const select = async (sessionId: number) => {
  selectedId.value = sessionId;
  isLoading.value = true;
  const path = { meetingId: props.meeting.id, sessionId };
  try {
    const [people, chat] = await Promise.all([findMeetingAttendanceApi(path), findMeetingMessagesApi(path)]);
    // Another session may have been chosen meanwhile
    if (selectedId.value === sessionId) {
      attendance.value = people.data;
      messages.value = chat.data;
      isLoading.value = false;
    }
  } catch (error) {
    if (selectedId.value === sessionId) {
      selectedId.value = null;
      isLoading.value = false;
      toast.error(getErrorMessage(error, 'Không tải được buổi họp này.'));
    }
  }
};

const { isBusy, run } = useBusyAction();
const exportCsv = () => run(async () => {
  const session = selected.value!;
  const file = await exportMeetingAttendanceApi({ meetingId: props.meeting.id, sessionId: session.id });
  const time = session.startedAt.slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
  downloadBlob(file, `diem-danh-${props.meeting.code}-${time}.csv`);
});
</script>
