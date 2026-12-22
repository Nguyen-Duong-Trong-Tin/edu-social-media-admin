<template>
  <Card class="shadow-sm p-6 gap-4">
    <CardHeader class="p-0 flex flex-row justify-between items-center gap-2">
      <div class="relative w-72">
        <Search class="size-4 top-1/2 -translate-y-1/2 text-neutral-500 absolute left-3" />
        <Input class="border-transparent bg-neutral-100 pl-9 h-9" placeholder="Search by title or code..."
          aria-label="Search meetings" v-model="searchKeyword" />
      </div>
      <Button variant="outline" size="sm" class="gap-2" @click="showFilters = !showFilters"
        :class="{ 'bg-neutral-100': showFilters }">
        <SlidersHorizontal class="size-4" /> Filter
      </Button>
    </CardHeader>

    <div v-if="showFilters"
      class="flex flex-wrap items-center gap-4 p-4 rounded-lg bg-neutral-50 border border-neutral-100">
      <div v-if="canViewGroups" class="flex flex-col gap-1.5 w-48">
        <Label for="filter-group" class="text-xs text-neutral-500 font-medium">Filter by Group</Label>
        <select id="filter-group" v-model="filterGroup" :class="SELECT_CLASS">
          <option value="">All Groups</option>
          <option v-for="group in groups" :key="group.id" :value="group.id">{{ group.name }}</option>
        </select>
      </div>

      <div class="flex flex-col gap-1.5 w-48">
        <Label for="filter-status" class="text-xs text-neutral-500 font-medium">Filter by Status</Label>
        <select id="filter-status" v-model="filterLive" :class="SELECT_CLASS">
          <option value="all">All Statuses</option>
          <option value="live">Live</option>
          <option value="idle">Not live</option>
        </select>
      </div>

      <div class="flex flex-col gap-1.5 w-40">
        <Label for="filter-from" class="text-xs text-neutral-500 font-medium">Created from</Label>
        <input id="filter-from" type="date" v-model="filterFrom" :max="filterTo || undefined" :class="SELECT_CLASS" />
      </div>

      <div class="flex flex-col gap-1.5 w-40">
        <Label for="filter-to" class="text-xs text-neutral-500 font-medium">Created to</Label>
        <input id="filter-to" type="date" v-model="filterTo" :min="filterFrom || undefined" :class="SELECT_CLASS" />
      </div>

      <Button variant="ghost" size="sm" class="mt-5 text-neutral-500 text-xs h-8 px-2" @click="resetFilters">
        Reset
      </Button>
    </div>

    <CardContent class="p-0 gap-0 overflow-x-auto mt-4">
      <Table>
        <TableHeader>
          <TableRow class="border-neutral-200 border-solid">
            <TableHead class="text-neutral-500">Code</TableHead>
            <TableHead class="text-neutral-500">Title</TableHead>
            <TableHead class="text-neutral-500">Group</TableHead>
            <TableHead class="text-neutral-500">Host</TableHead>
            <TableHead class="text-neutral-500">Schedule</TableHead>
            <TableHead class="text-neutral-500">Status</TableHead>
            <TableHead class="text-neutral-500 text-right">Sessions</TableHead>
            <TableHead class="text-neutral-500">Last session</TableHead>
            <TableHead class="text-right text-neutral-500">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(meeting, index) in meetings" :key="meeting.id"
            :class="{ 'bg-neutral-100/50': index % 2 !== 0 }" class="border-neutral-200 border-solid">
            <TableCell class="font-mono text-xs whitespace-nowrap">{{ meeting.code }}</TableCell>
            <TableCell>
              <router-link :to="`/meetings/${meeting.id}`" :title="meeting.title"
                class="block max-w-56 truncate font-medium text-neutral-900 hover:text-[#1877F2]">
                {{ meeting.title }}
              </router-link>
            </TableCell>
            <TableCell>
              <span class="block max-w-40 truncate text-xs" :title="meeting.groupName ?? ''">
                {{ meeting.groupName ?? '—' }}
              </span>
            </TableCell>
            <TableCell class="whitespace-nowrap">{{ meeting.hostName }}</TableCell>
            <TableCell class="text-neutral-500 text-xs whitespace-nowrap">
              {{ formatDateTime(meeting.scheduledStartAt) }}
            </TableCell>
            <TableCell>
              <MeetingStatusBadge :live="meeting.live" />
            </TableCell>
            <TableCell class="text-right">{{ meeting.sessionCount }}</TableCell>
            <TableCell class="text-neutral-500 text-xs whitespace-nowrap">
              {{ formatDateTime(meeting.lastSessionAt) }}
            </TableCell>
            <TableCell class="text-right">
              <div class="flex justify-end items-center gap-2">
                <Button variant="ghost" size="icon" class="size-8 text-[#1877F2]" title="View" aria-label="View"
                  @click="router.push(`/meetings/${meeting.id}`)">
                  <Eye class="size-4" />
                </Button>

                <ConfirmDialog v-if="meeting.live && canEdit" title="End this meeting?"
                  description="Everyone in the call will be disconnected." confirmText="End meeting"
                  @confirm="handleEnd(meeting.id)">
                  <Button variant="ghost" size="icon" class="size-8 text-amber-600" title="End" aria-label="End">
                    <PhoneOff class="size-4" />
                  </Button>
                </ConfirmDialog>

                <ConfirmDialog v-if="canDelete" title="Delete this meeting?" :description="DELETE_MEETING_DESCRIPTION"
                  @confirm="handleDelete(meeting.id)">
                  <Button variant="ghost" size="icon" class="size-8 text-[#e7000b]" title="Delete" aria-label="Delete">
                    <Trash2 class="size-4" />
                  </Button>
                </ConfirmDialog>
              </div>
            </TableCell>
          </TableRow>
          <TableRow v-if="meetings.length === 0">
            <TableCell colspan="9" class="text-center py-8 text-neutral-400">
              {{ isLoading ? 'Loading...' : 'No meetings found matching search criteria.' }}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </CardContent>

    <CardFooter class="p-0 mt-4">
      <TablePagination :page="currentPage" :totalPages="totalPages" @change="changePage" />
    </CardFooter>
  </Card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { watchDebounced } from '@vueuse/core';
import { toast } from 'vue-sonner';
import { Eye, PhoneOff, Search, SlidersHorizontal, Trash2 } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import TablePagination from '@/components/TablePagination.vue';
import MeetingStatusBadge from './MeetingStatusBadge.vue';
import { DELETE_MEETING_DESCRIPTION } from './constants';

import type { IGroup } from '@/interfaces/groups';
import type { IMeeting, IMeetingsFind } from '@/interfaces/meetings';
import { formatDateTime } from '@/utils/format';
import { getMeetingErrorMessage } from '@/utils/meetingError';
import { hasPermission, PERMISSIONS } from '@/utils/permission';

defineProps<{
  meetings: IMeeting[]
}>();

const SELECT_CLASS = 'h-8 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-xs outline-hidden '
  + 'focus-visible:ring-2 focus-visible:ring-ring/50 w-full';
const PAGE_SIZE = 10;

const store = useStore();
const router = useRouter();

const showFilters = ref(false);
const searchKeyword = ref('');
const filterGroup = ref<number | ''>('');
const filterLive = ref<'all' | 'live' | 'idle'>('all');
const filterFrom = ref('');
const filterTo = ref('');
const currentPage = ref(0);
const isLoading = ref(true);

const account = computed(() => store.state.accounts.loggedInAccount);
const canEdit = computed(() => hasPermission(account.value, PERMISSIONS.EDIT_MEETINGS));
const canDelete = computed(() => hasPermission(account.value, PERMISSIONS.DELETE_MEETINGS));
const canViewGroups = computed(() => hasPermission(account.value, PERMISSIONS.VIEW_GROUPS));

const groups = computed<IGroup[]>(() => store.state.groups.groups);
const totalPages = computed<number>(() => store.state.meetings.totalPages || 1);

const fetchMeetings = async () => {
  const params: IMeetingsFind = {
    page: currentPage.value,
    size: PAGE_SIZE,
    keyword: searchKeyword.value.trim() || undefined,
    groupId: filterGroup.value || undefined,
    live: filterLive.value === 'all' ? undefined : filterLive.value === 'live',
    from: filterFrom.value || undefined,
    to: filterTo.value || undefined,
  };
  isLoading.value = true;
  try {
    await store.dispatch('meetings/findMeetingsAction', params);
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Failed to load meetings.'));
  } finally {
    isLoading.value = false;
  }
};

const changePage = (page: number) => {
  currentPage.value = page;
  fetchMeetings();
};

const resetFilters = () => {
  searchKeyword.value = '';
  filterGroup.value = '';
  filterLive.value = 'all';
  filterFrom.value = '';
  filterTo.value = '';
};

watchDebounced([searchKeyword, filterGroup, filterLive, filterFrom, filterTo], () => changePage(0), { debounce: 300 });

onMounted(fetchMeetings);

// The layout loads the account and its permissions asynchronously
watch(canViewGroups, (can) => {
  if (can) {
    store.dispatch('groups/findGroupsAction', { size: 100 });
  }
}, { immediate: true });

const handleEnd = async (id: number) => {
  try {
    await store.dispatch('meetings/endMeetingAction', id);
    toast.success('Meeting ended successfully.');
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Failed to end the meeting.'));
  }
  fetchMeetings();
};

const handleDelete = async (id: number) => {
  try {
    await store.dispatch('meetings/deleteMeetingAction', id);
    toast.success('Meeting deleted successfully.');
    // Deleting the only row of the last page would leave an empty page
    if (store.state.meetings.meetings.length === 1 && currentPage.value > 0) {
      currentPage.value--;
    }
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Failed to delete the meeting.'));
  }
  fetchMeetings();
};
</script>
