<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Báo cáo" description="Mỗi mục gồm mọi báo cáo về cùng một nội dung." />
    <DetailTabs :tabs="tabs">
      <template #open><ReportDesk key="open" /></template>
      <template #done><ReportDesk key="done" isDone /></template>
    </DetailTabs>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useStore } from 'vuex';

import DetailTabs from '@/components/common/DetailTabs.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import type { ITab } from '@/interfaces/ui';
import ReportDesk from './ReportDesk.vue';

const store = useStore();
const tabs = computed<ITab[]>(() => [
  { key: 'open', label: 'Đang chờ', count: store.state.reports.openCount },
  { key: 'done', label: 'Đã xử lý' },
]);
</script>
