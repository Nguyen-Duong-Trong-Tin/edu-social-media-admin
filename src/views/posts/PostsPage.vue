<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Bài viết" />
    <DetailTabs :tabs="TABS">
      <template #personal><PostsTable kind="personal" /></template>
      <template #groups><PostsTable kind="group" /></template>
    </DetailTabs>
  </div>
</template>

<script setup lang="ts">
import DetailTabs from '@/components/common/DetailTabs.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import type { ITab } from '@/interfaces/ui';
import { PERMISSIONS } from '@/utils/permission';
import PostsTable from './PostsTable.vue';

const TABS: ITab[] = [
  { key: 'personal', label: 'Cá nhân', permissions: [PERMISSIONS.VIEW_POSTS] },
  { key: 'groups', label: 'Trong nhóm', permissions: [PERMISSIONS.VIEW_GROUPS] },
];
</script>
