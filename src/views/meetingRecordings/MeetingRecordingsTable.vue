<template>
  <Card class="shadow-sm p-6 gap-4">
    <CardHeader v-if="!meetingCode" class="p-0 flex flex-wrap flex-row items-end gap-4">
      <div class="flex flex-col gap-1.5 w-56">
        <Label for="recording-code" class="text-xs text-neutral-500 font-medium">Meeting code</Label>
        <Input id="recording-code" class="h-8 text-xs" placeholder="abc-defg-hij" v-model="filterCode" />
      </div>
      <div class="flex flex-col gap-1.5 w-40">
        <Label for="recording-status" class="text-xs text-neutral-500 font-medium">Status</Label>
        <select id="recording-status" v-model="filterStatus" :class="SELECT_CLASS">
          <option value="">All Statuses</option>
          <option v-for="(status, key) in STATUSES" :key="key" :value="key">{{ status.label }}</option>
        </select>
      </div>
      <div class="flex flex-col gap-1.5 w-40">
        <Label for="recording-from" class="text-xs text-neutral-500 font-medium">From</Label>
        <input id="recording-from" type="date" v-model="filterFrom" :max="filterTo || undefined" :class="SELECT_CLASS" />
      </div>
      <div class="flex flex-col gap-1.5 w-40">
        <Label for="recording-to" class="text-xs text-neutral-500 font-medium">To</Label>
        <input id="recording-to" type="date" v-model="filterTo" :min="filterFrom || undefined" :class="SELECT_CLASS" />
      </div>
      <Button variant="ghost" size="sm" class="text-neutral-500 text-xs h-8 px-2" @click="resetFilters">Reset</Button>
    </CardHeader>

    <CardContent class="p-0 overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow class="border-neutral-200 border-solid">
            <TableHead v-if="!meetingCode" class="text-neutral-500">Meeting</TableHead>
            <TableHead class="text-neutral-500">Session</TableHead>
            <TableHead class="text-neutral-500">Started</TableHead>
            <TableHead class="text-neutral-500">Duration</TableHead>
            <TableHead class="text-neutral-500">Size</TableHead>
            <TableHead class="text-neutral-500">Status</TableHead>
            <TableHead class="text-neutral-500">Recorded by</TableHead>
            <TableHead class="text-neutral-500 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="recording in recordings" :key="recording.id" class="border-neutral-200 border-solid">
            <TableCell v-if="!meetingCode">
              <div class="flex flex-col max-w-56">
                <span class="font-medium truncate" :title="recording.meetingTitle">{{ recording.meetingTitle }}</span>
                <span class="text-neutral-500 text-[11px] font-mono">{{ recording.meetingCode }}</span>
              </div>
            </TableCell>
            <TableCell class="text-neutral-500">#{{ recording.sessionId }}</TableCell>
            <TableCell class="whitespace-nowrap">
              {{ formatDateTime(recording.startedAt ?? recording.createdAt) }}
            </TableCell>
            <TableCell>{{ formatDuration(recording.durationSeconds) }}</TableCell>
            <TableCell class="whitespace-nowrap">{{ formatBytes(recording.sizeBytes) }}</TableCell>
            <TableCell>
              <Badge variant="secondary" :class="STATUSES[recording.status].class">
                {{ STATUSES[recording.status].label }}
              </Badge>
            </TableCell>
            <TableCell class="whitespace-nowrap">{{ recording.startedByName ?? '—' }}</TableCell>
            <TableCell>
              <div class="flex justify-end items-center gap-2">
                <template v-if="recording.status === 'READY'">
                  <Button variant="ghost" size="icon" class="size-8 text-[#1877F2]" title="Watch" aria-label="Watch"
                    @click="playing = recording">
                    <Play class="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" class="size-8 text-neutral-600" title="Download"
                    aria-label="Download" @click="handleDownload(recording.id)">
                    <Download class="size-4" />
                  </Button>
                </template>
                <ConfirmDialog v-if="canDelete && (recording.status === 'READY' || recording.status === 'FAILED')"
                  title="Delete this recording?" description="The video file is deleted too. This action cannot be undone."
                  @confirm="handleDelete(recording.id)">
                  <Button variant="ghost" size="icon" class="size-8 text-[#e7000b]" title="Delete" aria-label="Delete">
                    <Trash2 class="size-4" />
                  </Button>
                </ConfirmDialog>
              </div>
            </TableCell>
          </TableRow>
          <TableRow v-if="recordings.length === 0">
            <TableCell :colspan="meetingCode ? 7 : 8" class="text-center py-8 text-neutral-400">
              {{ isLoading ? 'Loading...' : 'No recordings found.' }}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </CardContent>

    <CardFooter class="p-0">
      <TablePagination :page="currentPage" :totalPages="totalPages" @change="changePage" />
    </CardFooter>
  </Card>

  <RecordingPlayerDialog v-if="playing" :recording="playing" @close="playing = null" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useStore } from 'vuex';
import { watchDebounced } from '@vueuse/core';
import { toast } from 'vue-sonner';
import { Download, Play, Trash2 } from 'lucide-vue-next';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import TablePagination from '@/components/TablePagination.vue';
import RecordingPlayerDialog from './RecordingPlayerDialog.vue';

import type { IMeetingRecording, IMeetingRecordingsFind, MeetingRecordingStatus } from '@/interfaces/meetingRecordings';
import { downloadUrl } from '@/utils/download';
import { formatBytes, formatDateTime, formatDuration } from '@/utils/format';
import { getMeetingErrorMessage } from '@/utils/meetingError';
import { hasPermission, PERMISSIONS } from '@/utils/permission';

const props = defineProps<{
  // Only the recordings of this meeting, without filters
  meetingCode?: string;
}>();

const SELECT_CLASS = 'h-8 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs outline-hidden '
  + 'focus-visible:ring-2 focus-visible:ring-ring/50 w-full';
const PAGE_SIZE = 10;
const STATUSES: Record<MeetingRecordingStatus, { label: string, class: string }> = {
  STARTING: { label: 'Starting', class: 'bg-amber-100 text-amber-700' },
  RECORDING: { label: 'Recording', class: 'bg-red-100 text-red-700' },
  READY: { label: 'Ready', class: 'bg-emerald-100 text-emerald-700' },
  FAILED: { label: 'Failed', class: 'bg-neutral-100 text-neutral-600' },
};

const store = useStore();

const filterCode = ref('');
const filterStatus = ref<MeetingRecordingStatus | ''>('');
const filterFrom = ref('');
const filterTo = ref('');
const currentPage = ref(0);
const isLoading = ref(true);
const playing = ref<IMeetingRecording | null>(null);

const recordings = computed<IMeetingRecording[]>(() => store.state.meetingRecordings.meetingRecordings);
const totalPages = computed<number>(() => store.state.meetingRecordings.totalPages || 1);
const canDelete = computed(() =>
  hasPermission(store.state.accounts.loggedInAccount, PERMISSIONS.DELETE_RECORDINGS));

const fetchRecordings = async () => {
  const params: IMeetingRecordingsFind = {
    page: currentPage.value,
    size: PAGE_SIZE,
    meetingCode: props.meetingCode || filterCode.value.trim() || undefined,
    status: filterStatus.value || undefined,
    from: filterFrom.value || undefined,
    to: filterTo.value || undefined,
  };
  isLoading.value = true;
  try {
    await store.dispatch('meetingRecordings/findMeetingRecordingsAction', params);
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Failed to load recordings.'));
  } finally {
    isLoading.value = false;
  }
};

const changePage = (page: number) => {
  currentPage.value = page;
  fetchRecordings();
};

const resetFilters = () => {
  filterCode.value = '';
  filterStatus.value = '';
  filterFrom.value = '';
  filterTo.value = '';
};

watchDebounced([filterCode, filterStatus, filterFrom, filterTo], () => changePage(0), { debounce: 300 });

onMounted(() => {
  // The list may still hold the recordings of another meeting
  store.commit('meetingRecordings/clearMeetingRecordingsMutation');
  fetchRecordings();
});

const handleDownload = async (id: number) => {
  try {
    const { url } = await store.dispatch('meetingRecordings/findPlaybackUrlAction', { id, download: true });
    downloadUrl(url);
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Failed to download the recording.'));
  }
};

const handleDelete = async (id: number) => {
  try {
    await store.dispatch('meetingRecordings/deleteMeetingRecordingAction', id);
    toast.success('Recording deleted successfully.');
    // Deleting the only row of the last page would leave an empty page
    if (recordings.value.length === 1 && currentPage.value > 0) {
      currentPage.value--;
    }
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Failed to delete the recording.'));
  }
  fetchRecordings();
};
</script>
