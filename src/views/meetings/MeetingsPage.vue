<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Cuộc họp" />
    <DetailTabs :tabs="tabs">
      <template #meetings><MeetingsTable /></template>
      <template #recordings><MeetingRecordingsView /></template>
    </DetailTabs>
  </div>
</template>

<script setup lang="ts">
import DetailTabs from '@/components/common/DetailTabs.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import type { ITab } from '@/interfaces/ui';
import { PERMISSIONS } from '@/utils/permission';
import MeetingRecordingsView from '@/views/meetingRecordings/MeetingRecordingsView.vue';
import MeetingsTable from './MeetingsTable.vue';

const tabs: ITab[] = [
  { key: 'meetings', label: 'Cuộc họp', permissions: [PERMISSIONS.VIEW_MEETINGS] },
  { key: 'recordings', label: 'Bản ghi', permissions: [PERMISSIONS.VIEW_RECORDINGS] },
];
</script>
