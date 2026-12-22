<template>
  <Card class="shadow-sm p-6">
    <Table>
      <TableHeader>
        <TableRow class="border-neutral-200 border-solid">
          <TableHead class="text-neutral-500">Started</TableHead>
          <TableHead class="text-neutral-500">Ended</TableHead>
          <TableHead class="text-neutral-500">Duration</TableHead>
          <TableHead class="text-neutral-500">Started by</TableHead>
          <TableHead class="text-neutral-500 text-right">Participants</TableHead>
          <TableHead class="text-neutral-500 text-right">Recordings</TableHead>
          <TableHead class="text-neutral-500 text-right">Details</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="session in sessions" :key="session.id"
          class="border-neutral-200 border-solid cursor-pointer hover:bg-neutral-50"
          :class="{ 'bg-[#1877F2]/5': session.id === selectedId }" @click="select(session.id)">
          <TableCell class="whitespace-nowrap">{{ formatDateTime(session.startedAt) }}</TableCell>
          <TableCell class="whitespace-nowrap">
            <MeetingStatusBadge v-if="!session.endedAt" live />
            <template v-else>{{ formatDateTime(session.endedAt) }}</template>
          </TableCell>
          <TableCell>{{ formatDuration(session.durationSeconds) }}</TableCell>
          <TableCell>{{ session.startedByName ?? '—' }}</TableCell>
          <TableCell class="text-right">{{ session.participantCount }}</TableCell>
          <TableCell class="text-right">{{ session.recordingCount }}</TableCell>
          <TableCell class="text-right">
            <Button variant="ghost" size="sm" class="text-[#1877F2]" :aria-pressed="session.id === selectedId"
              @click.stop="select(session.id)">
              Attendance
            </Button>
          </TableCell>
        </TableRow>
        <TableRow v-if="sessions.length === 0">
          <TableCell colspan="7" class="text-center py-8 text-neutral-400">This meeting was never held.</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </Card>

  <Card v-if="selected" class="shadow-sm p-6 gap-4">
    <div class="flex justify-between items-center gap-2">
      <h2 class="font-semibold text-base">Session of {{ formatDateTime(selected.startedAt) }}</h2>
      <div class="flex gap-2">
        <Button variant="outline" size="sm" class="gap-2" :class="{ 'bg-neutral-100': isChatShown }"
          @click="isChatShown = !isChatShown">
          <MessageSquare class="size-4" /> {{ isChatShown ? 'Show attendance' : 'Show chat log' }}
        </Button>
        <Button variant="outline" size="sm" class="gap-2" :disabled="isExporting" @click="exportCsv">
          <Download class="size-4" /> Export CSV
        </Button>
      </div>
    </div>

    <p v-if="isLoading" class="py-8 text-center text-neutral-400 text-sm">Loading...</p>

    <ul v-else-if="isChatShown" class="flex flex-col gap-3 max-h-96 overflow-y-auto">
      <li v-for="message in messages" :key="message.id" class="text-sm">
        <div class="flex items-baseline gap-2">
          <span class="font-medium">{{ message.fullName }}</span>
          <span class="text-neutral-400 text-xs">{{ formatDateTime(message.createdAt) }}</span>
          <Badge v-if="message.deleted" variant="destructive">Deleted</Badge>
        </div>
        <p class="whitespace-pre-line break-words text-neutral-700" :class="{ 'line-through': message.deleted }">
          {{ message.content }}
        </p>
      </li>
      <li v-if="messages.length === 0" class="py-8 text-center text-neutral-400 text-sm">No messages were sent.</li>
    </ul>

    <Table v-else>
      <TableHeader>
        <TableRow class="border-neutral-200 border-solid">
          <TableHead class="text-neutral-500">Name</TableHead>
          <TableHead class="text-neutral-500">Email</TableHead>
          <TableHead class="text-neutral-500">First joined</TableHead>
          <TableHead class="text-neutral-500">Last left</TableHead>
          <TableHead class="text-neutral-500">Total time</TableHead>
          <TableHead class="text-neutral-500 text-right">Joins</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="item in attendance" :key="item.userId" class="border-neutral-200 border-solid">
          <TableCell class="font-medium">{{ item.fullName }}</TableCell>
          <TableCell class="text-neutral-500">{{ item.email }}</TableCell>
          <TableCell class="whitespace-nowrap">{{ formatDateTime(item.firstJoinedAt) }}</TableCell>
          <TableCell class="whitespace-nowrap">
            {{ item.lastLeftAt ? formatDateTime(item.lastLeftAt) : 'In the call' }}
          </TableCell>
          <TableCell>{{ formatDuration(item.totalSeconds) }}</TableCell>
          <TableCell class="text-right">{{ item.joinCount }}</TableCell>
        </TableRow>
        <TableRow v-if="attendance.length === 0">
          <TableCell colspan="6" class="text-center py-8 text-neutral-400">Nobody joined this session.</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </Card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useStore } from 'vuex';
import { toast } from 'vue-sonner';
import { Download, MessageSquare } from 'lucide-vue-next';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import MeetingStatusBadge from './MeetingStatusBadge.vue';

import type { IMeeting, IMeetingAttendance, IMeetingMessage, IMeetingSession } from '@/interfaces/meetings';
import { downloadBlob } from '@/utils/download';
import { formatDateTime, formatDuration } from '@/utils/format';
import { getMeetingErrorMessage } from '@/utils/meetingError';

const props = defineProps<{
  meeting: IMeeting;
  sessions: IMeetingSession[];
}>();

const store = useStore();

const selectedId = ref<number | null>(null);
const attendance = ref<IMeetingAttendance[]>([]);
const messages = ref<IMeetingMessage[]>([]);
const isChatShown = ref(false);
const isLoading = ref(false);
const isExporting = ref(false);

const selected = computed(() => props.sessions.find((session) => session.id === selectedId.value));

const select = async (sessionId: number) => {
  selectedId.value = sessionId;
  isLoading.value = true;
  const path = { meetingId: props.meeting.id, sessionId };
  try {
    const [people, chat] = await Promise.all([
      store.dispatch('meetings/findMeetingAttendanceAction', path),
      store.dispatch('meetings/findMeetingMessagesAction', path),
    ]);
    // Another session may have been chosen meanwhile
    if (selectedId.value === sessionId) {
      attendance.value = people;
      messages.value = chat;
      isLoading.value = false;
    }
  } catch (error) {
    if (selectedId.value === sessionId) {
      selectedId.value = null;
      isLoading.value = false;
      toast.error(getMeetingErrorMessage(error, 'Failed to load the session.'));
    }
  }
};

const exportCsv = async () => {
  const session = selected.value!;
  isExporting.value = true;
  try {
    const file = await store.dispatch('meetings/exportMeetingAttendanceAction',
      { meetingId: props.meeting.id, sessionId: session.id });
    const time = session.startedAt.slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
    downloadBlob(file, `diem-danh-${props.meeting.code}-${time}.csv`);
  } catch {
    toast.error('Failed to export the attendance.');
  } finally {
    isExporting.value = false;
  }
};
</script>
