<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Nhóm học" />
    <DetailTabs :tabs="TABS">
      <template #groups><GroupsTable /></template>
      <template #topics><TopicsTable /></template>
    </DetailTabs>
  </div>
</template>

<script setup lang="ts">
import DetailTabs from '@/components/common/DetailTabs.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import type { ITab } from '@/interfaces/ui';
import GroupsTable from './GroupsTable.vue';
import TopicsTable from './TopicsTable.vue';

const TABS: ITab[] = [{ key: 'groups', label: 'Nhóm' }, { key: 'topics', label: 'Chủ đề' }];
</script>
