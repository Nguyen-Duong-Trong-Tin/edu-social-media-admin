<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <router-link to="/meetings" class="flex w-fit items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900">
      <ChevronLeft class="size-4" aria-hidden="true" /> Cuộc họp
    </router-link>

    <div v-if="!detail" class="py-16 text-center text-neutral-500" :role="error ? 'alert' : 'status'">
      <p>{{ isMissing ? 'Không tìm thấy cuộc họp này. Có thể nó đã bị xoá.' : error || 'Đang tải…' }}</p>
      <Button v-if="error && !isMissing" variant="outline" size="sm" class="mt-3" @click="load">Thử lại</Button>
    </div>

    <template v-else>
      <section class="flex flex-col gap-6 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-3">
              <h1 class="min-w-0 break-words text-2xl font-bold leading-8">{{ detail.meeting.title }}</h1>
              <MeetingStatusBadge :live="detail.meeting.live" />
            </div>
            <p v-if="detail.meeting.description" class="whitespace-pre-line break-words text-sm text-neutral-600">
              {{ detail.meeting.description }}
            </p>
            <div class="flex items-center gap-1 text-sm">
              <span class="min-w-0 break-all font-mono text-neutral-600">{{ detail.meeting.joinUrl }}</span>
              <Button variant="ghost" size="icon" class="size-7 text-neutral-500" title="Sao chép liên kết"
                aria-label="Sao chép liên kết" @click="copyLink">
                <Copy class="size-3.5" />
              </Button>
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-2">
            <Button v-if="detail.meeting.live && can(PERMISSIONS.EDIT_MEETINGS)" variant="outline" size="sm"
              class="text-amber-700" @click="askEnd">
              <PhoneOff class="size-4" aria-hidden="true" /> Kết thúc
            </Button>
            <Button v-if="can(PERMISSIONS.DELETE_MEETINGS)" variant="outline" size="sm" class="text-red-600"
              @click="askDelete">
              <Trash2 class="size-4" aria-hidden="true" /> Xoá
            </Button>
          </div>
        </div>

        <dl class="grid grid-cols-2 gap-4 text-sm lg:grid-cols-4">
          <div v-for="item in information" :key="item.label" class="flex min-w-0 flex-col gap-0.5">
            <dt class="text-xs text-neutral-500">{{ item.label }}</dt>
            <dd class="break-words font-medium text-neutral-900">{{ item.value }}</dd>
          </div>
        </dl>

        <ul class="flex flex-wrap gap-2" aria-label="Cài đặt cuộc họp">
          <li v-for="setting in settings" :key="setting.label"
            class="flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-1 text-xs"
            :class="setting.isOn ? 'text-neutral-800' : 'text-neutral-500'">
            <component :is="setting.isOn ? Check : X" class="size-3" :class="{ 'text-emerald-600': setting.isOn }"
              aria-hidden="true" />
            {{ setting.label }}<span class="sr-only">: {{ setting.isOn ? 'bật' : 'tắt' }}</span>
          </li>
        </ul>
      </section>

      <DetailTabs :tabs="tabs">
        <template #sessions>
          <MeetingSessions :key="detail.meeting.id" :meeting="detail.meeting" :sessions="detail.sessions" />
        </template>
        <template #invitees>
          <StaticTable :rows="detail.invitees" :columns="INVITEE_COLUMNS" emptyText="Không mời ai.">
            <template #cell-fullName="{ row }"><span class="font-medium">{{ row.fullName }}</span></template>
            <template #cell-role="{ row }">{{ row.role === 'CO_HOST' ? 'Đồng chủ phòng' : 'Người được mời' }}</template>
          </StaticTable>
        </template>
        <template #recordings>
          <MeetingRecordingsTable :key="detail.meeting.code" :meetingCode="detail.meeting.code" />
        </template>
      </DetailTabs>
    </template>

    <ConfirmDialog v-model:open="isConfirmOpen" v-bind="confirmation" />
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Check, ChevronLeft, Copy, PhoneOff, Trash2, X } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

import { deleteMeetingApi, endMeetingApi, findMeetingByIdApi } from '@/apis/meetings';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import DetailTabs from '@/components/common/DetailTabs.vue';
import StaticTable from '@/components/common/StaticTable.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useConfirmation } from '@/composables/useConfirmation';
import { useRemote } from '@/composables/useRemote';
import type { MeetingAccessType } from '@/interfaces/meetings';
import type { IColumn, ITab } from '@/interfaces/ui';
import { formatDateTime } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import MeetingRecordingsTable from './MeetingRecordingsTable.vue';
import MeetingSessions from './MeetingSessions.vue';
import MeetingStatusBadge from './MeetingStatusBadge.vue';
import { DELETE_MEETING_DESCRIPTION, END_MEETING_DESCRIPTION } from './constants';

const ACCESS_TYPES: Record<MeetingAccessType, string> = {
  OPEN: 'Ai có liên kết cũng vào được',
  TRUSTED: 'Thành viên nhóm và người được mời',
  RESTRICTED: 'Chỉ người được mời',
};
const INVITEE_COLUMNS: IColumn[] = [
  { key: 'fullName', label: 'Họ tên' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Vai trò' },
];

const route = useRoute();
const router = useRouter();
const { can } = useAccount();

const meetingId = computed(() => Number(route.params.id));
const { data: detail, error, isMissing, load, clear } = useRemote(() => findMeetingByIdApi(meetingId.value));

watch(meetingId, (id) => {
  if (!id) return;
  // Never show the previous meeting while this one loads
  clear();
  load();
}, { immediate: true });
watch(error, (message) => { if (message && detail.value) toast.error(message); });

const tabs = computed<ITab[]>(() => [
  { key: 'sessions', label: 'Các buổi', count: detail.value?.sessions.length },
  { key: 'invitees', label: 'Người được mời', count: detail.value?.invitees.length },
  { key: 'recordings', label: 'Bản ghi', permissions: [PERMISSIONS.VIEW_RECORDINGS] },
]);

const information = computed(() => {
  const meeting = detail.value!.meeting;
  return [
    { label: 'Mã phòng', value: meeting.code },
    { label: 'Chủ phòng', value: meeting.hostName },
    { label: 'Nhóm', value: meeting.groupName ?? '—' },
    { label: 'Ai được vào', value: ACCESS_TYPES[meeting.accessType] },
    { label: 'Lịch bắt đầu', value: formatDateTime(meeting.scheduledStartAt) },
    { label: 'Lịch kết thúc', value: formatDateTime(meeting.scheduledEndAt) },
    { label: 'Ngày tạo', value: formatDateTime(meeting.createdAt) },
    { label: 'Buổi gần nhất', value: formatDateTime(meeting.lastSessionAt) },
  ];
});

const settings = computed(() => {
  const meeting = detail.value!.meeting;
  return [
    { label: 'Chủ phòng phải vào trước', isOn: meeting.hostMustJoinFirst },
    { label: 'Tắt mic khi vào', isOn: meeting.muteOnEntry },
    { label: 'Chia sẻ màn hình', isOn: meeting.allowScreenShare },
    { label: 'Nhắn tin', isOn: meeting.allowChat },
    { label: 'Thả biểu cảm', isOn: meeting.allowReactions },
    { label: 'Bật mic', isOn: meeting.allowMicrophone },
    { label: 'Bật camera', isOn: meeting.allowCamera },
  ];
});

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(detail.value!.meeting.joinUrl);
    toast.success('Đã sao chép liên kết');
  } catch {
    toast.error('Không sao chép được liên kết.');
  }
};

const { isOpen: isConfirmOpen, confirmation, ask } = useConfirmation();
const askEnd = () => ask({
  title: 'Kết thúc cuộc họp này?', description: END_MEETING_DESCRIPTION, confirmText: 'Kết thúc', dangerous: true,
  action: async () => {
    // Loads again after an error too: somebody else may have ended it
    try {
      await endMeetingApi(meetingId.value);
      toast.success('Đã kết thúc cuộc họp');
    } finally {
      load();
    }
  },
});
const askDelete = () => ask({
  title: 'Xoá cuộc họp này?', description: DELETE_MEETING_DESCRIPTION, confirmText: 'Xoá', dangerous: true,
  action: async () => {
    await deleteMeetingApi(meetingId.value);
    toast.success('Đã xoá cuộc họp');
    router.push('/meetings');
  },
});
</script>
