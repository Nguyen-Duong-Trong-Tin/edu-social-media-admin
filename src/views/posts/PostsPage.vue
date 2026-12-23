<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Bài viết" />
    <DetailTabs :tabs="tabs">
      <template #personal><UserArticlesView /></template>
      <template #groups><GroupArticlesView /></template>
    </DetailTabs>
  </div>
</template>

<script setup lang="ts">
import DetailTabs from '@/components/common/DetailTabs.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import type { ITab } from '@/interfaces/ui';
import { PERMISSIONS } from '@/utils/permission';
import GroupArticlesView from '@/views/groupArticles/GroupArticlesView.vue';
import UserArticlesView from '@/views/userArticles/UserArticlesView.vue';

const tabs: ITab[] = [
  { key: 'personal', label: 'Cá nhân', permissions: [PERMISSIONS.VIEW_POSTS] },
  { key: 'groups', label: 'Trong nhóm', permissions: [PERMISSIONS.VIEW_GROUPS] },
];
</script>
