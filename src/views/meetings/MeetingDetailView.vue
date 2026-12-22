<template>
  <div class="flex p-8 flex-col flex-1 gap-6">
    <router-link to="/meetings" class="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900 w-fit">
      <ChevronLeft class="size-4" /> Meetings
    </router-link>

    <p v-if="!detail" class="py-16 text-center text-neutral-400">{{ loadError || 'Loading...' }}</p>

    <template v-else>
      <Card class="shadow-sm p-6 gap-6">
        <div class="flex justify-between items-start gap-4">
          <div class="flex flex-col gap-1 min-w-0">
            <div class="flex items-center gap-3">
              <h1 class="font-bold text-2xl leading-8 break-words min-w-0">{{ detail.meeting.title }}</h1>
              <MeetingStatusBadge :live="detail.meeting.live" />
            </div>
            <p v-if="detail.meeting.description" class="text-neutral-500 text-sm whitespace-pre-line break-words">
              {{ detail.meeting.description }}
            </p>
            <div class="flex items-center gap-1 text-sm">
              <span class="font-mono text-neutral-600">{{ detail.meeting.joinUrl }}</span>
              <Button variant="ghost" size="icon" class="size-7 text-neutral-500" title="Copy link"
                aria-label="Copy link" @click="copyLink">
                <Copy class="size-3.5" />
              </Button>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <ConfirmDialog v-if="detail.meeting.live && canEdit" title="End this meeting?"
              description="Everyone in the call will be disconnected." confirmText="End meeting" @confirm="handleEnd">
              <Button variant="outline" size="sm" class="gap-2 text-amber-600">
                <PhoneOff class="size-4" /> End
              </Button>
            </ConfirmDialog>
            <ConfirmDialog v-if="canDelete" title="Delete this meeting?" :description="DELETE_MEETING_DESCRIPTION"
              @confirm="handleDelete">
              <Button variant="outline" size="sm" class="gap-2 text-[#e7000b]">
                <Trash2 class="size-4" /> Delete
              </Button>
            </ConfirmDialog>
          </div>
        </div>

        <dl class="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div v-for="item in information" :key="item.label" class="flex flex-col gap-0.5 min-w-0">
            <dt class="text-neutral-500 text-xs">{{ item.label }}</dt>
            <dd class="font-medium text-neutral-900 break-words">{{ item.value }}</dd>
          </div>
        </dl>

        <ul class="flex flex-wrap gap-2" aria-label="Meeting settings">
          <li v-for="setting in settings" :key="setting.label"
            class="flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-1 text-xs"
            :class="setting.isOn ? 'text-neutral-800' : 'text-neutral-400'">
            <Check v-if="setting.isOn" class="size-3 text-emerald-600" />
            <X v-else class="size-3" />
            {{ setting.label }}<span class="sr-only">: {{ setting.isOn ? 'on' : 'off' }}</span>
          </li>
        </ul>
      </Card>

      <div class="flex flex-col gap-4">
        <div role="tablist" class="flex gap-1 border-b border-neutral-200">
          <button v-for="tab in tabs" :key="tab.key" role="tab" type="button" :aria-selected="activeTab === tab.key"
            class="px-4 py-2 -mb-px text-sm font-medium border-b-2 transition-colors"
            :class="activeTab === tab.key ? 'border-[#1877F2] text-[#1877F2]' : 'border-transparent text-neutral-500 hover:text-neutral-900'"
            @click="activeTab = tab.key">
            {{ tab.label }}
          </button>
        </div>

        <MeetingSessions v-if="activeTab === 'sessions'" :meeting="detail.meeting" :sessions="detail.sessions" />

        <Card v-else-if="activeTab === 'invitees'" class="shadow-sm p-6">
          <Table>
            <TableHeader>
              <TableRow class="border-neutral-200 border-solid">
                <TableHead class="text-neutral-500">Name</TableHead>
                <TableHead class="text-neutral-500">Email</TableHead>
                <TableHead class="text-neutral-500">Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="invitee in detail.invitees" :key="invitee.userId" class="border-neutral-200 border-solid">
                <TableCell class="font-medium">{{ invitee.fullName }}</TableCell>
                <TableCell class="text-neutral-500">{{ invitee.email }}</TableCell>
                <TableCell>{{ invitee.role === 'CO_HOST' ? 'Co-host' : 'Invitee' }}</TableCell>
              </TableRow>
              <TableRow v-if="detail.invitees.length === 0">
                <TableCell colspan="3" class="text-center py-8 text-neutral-400">Nobody was invited.</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>

        <MeetingRecordingsTable v-else :meetingCode="detail.meeting.code" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { toast } from 'vue-sonner';
import { Check, ChevronLeft, Copy, PhoneOff, Trash2, X } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import MeetingRecordingsTable from '@/views/meetingRecordings/MeetingRecordingsTable.vue';
import MeetingSessions from './MeetingSessions.vue';
import MeetingStatusBadge from './MeetingStatusBadge.vue';
import { DELETE_MEETING_DESCRIPTION } from './constants';

import type { IMeetingDetail, MeetingAccessType } from '@/interfaces/meetings';
import { formatDateTime } from '@/utils/format';
import { getMeetingErrorMessage } from '@/utils/meetingError';
import { hasPermission, PERMISSIONS } from '@/utils/permission';

const ACCESS_TYPES: Record<MeetingAccessType, string> = {
  OPEN: 'Open to anyone with the link',
  TRUSTED: 'Group members and invited people',
  RESTRICTED: 'Invited people only',
};

const store = useStore();
const route = useRoute();
const router = useRouter();

const meetingId = computed(() => Number(route.params.id));
const activeTab = ref<'sessions' | 'invitees' | 'recordings'>('sessions');
const loadError = ref('');

const account = computed(() => store.state.accounts.loggedInAccount);
const canEdit = computed(() => hasPermission(account.value, PERMISSIONS.EDIT_MEETINGS));
const canDelete = computed(() => hasPermission(account.value, PERMISSIONS.DELETE_MEETINGS));
const canViewRecordings = computed(() => hasPermission(account.value, PERMISSIONS.VIEW_RECORDINGS));

const detail = computed<IMeetingDetail | null>(() => store.state.meetings.meetingDetail);

const tabs = computed(() => [
  { key: 'sessions' as const, label: `Sessions (${detail.value?.sessions.length ?? 0})` },
  { key: 'invitees' as const, label: `Invitees (${detail.value?.invitees.length ?? 0})` },
  ...(canViewRecordings.value ? [{ key: 'recordings' as const, label: 'Recordings' }] : []),
]);

const information = computed(() => {
  const meeting = detail.value!.meeting;
  return [
    { label: 'Code', value: meeting.code },
    { label: 'Host', value: meeting.hostName },
    { label: 'Group', value: meeting.groupName ?? '—' },
    { label: 'Access', value: ACCESS_TYPES[meeting.accessType] },
    { label: 'Scheduled start', value: formatDateTime(meeting.scheduledStartAt) },
    { label: 'Scheduled end', value: formatDateTime(meeting.scheduledEndAt) },
    { label: 'Created', value: formatDateTime(meeting.createdAt) },
    { label: 'Last session', value: formatDateTime(meeting.lastSessionAt) },
  ];
});

const settings = computed(() => {
  const meeting = detail.value!.meeting;
  return [
    { label: 'Host must join first', isOn: meeting.hostMustJoinFirst },
    { label: 'Mute on entry', isOn: meeting.muteOnEntry },
    { label: 'Screen share', isOn: meeting.allowScreenShare },
    { label: 'Chat', isOn: meeting.allowChat },
    { label: 'Reactions', isOn: meeting.allowReactions },
    { label: 'Microphone', isOn: meeting.allowMicrophone },
    { label: 'Camera', isOn: meeting.allowCamera },
  ];
});

const fetchDetail = async () => {
  try {
    await store.dispatch('meetings/findMeetingByIdAction', meetingId.value);
  } catch (error) {
    loadError.value = getMeetingErrorMessage(error, 'Failed to load the meeting.');
    if (detail.value) {
      toast.error(loadError.value);
    }
  }
};

watch(meetingId, () => {
  // Never show the previous meeting while this one loads
  store.commit('meetings/setMeetingDetailMutation', null);
  loadError.value = '';
  fetchDetail();
}, { immediate: true });

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(detail.value!.meeting.joinUrl);
    toast.success('Link copied.');
  } catch {
    toast.error('Could not copy the link.');
  }
};

const handleEnd = async () => {
  try {
    await store.dispatch('meetings/endMeetingAction', meetingId.value);
    toast.success('Meeting ended successfully.');
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Failed to end the meeting.'));
  }
  fetchDetail();
};

const handleDelete = async () => {
  try {
    await store.dispatch('meetings/deleteMeetingAction', meetingId.value);
    toast.success('Meeting deleted successfully.');
    router.push('/meetings');
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Failed to delete the meeting.'));
  }
};
</script>
