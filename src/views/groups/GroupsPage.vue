<template>
  <div class="flex flex-col gap-4 p-4 lg:p-8">
    <PageHeader title="Nhóm học" />
    <DetailTabs :tabs="tabs">
      <template #groups><GroupsView /></template>
      <template #topics><GroupTopicsView /></template>
      <template #articles><GroupArticlesView /></template>
      <template #tasks><GroupTasksView /></template>
      <template #submissions><GroupTaskSubmissionsView /></template>
      <template #rooms><ChatRoomsView /></template>
      <template #messages><ChatMessagesView /></template>
    </DetailTabs>
  </div>
</template>

<script setup lang="ts">
import DetailTabs from '@/components/common/DetailTabs.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import type { ITab } from '@/interfaces/ui';
import { PERMISSIONS } from '@/utils/permission';
import ChatMessagesView from '@/views/chatMessages/ChatMessagesView.vue';
import ChatRoomsView from '@/views/chatRooms/ChatRoomsView.vue';
import GroupArticlesView from '@/views/groupArticles/GroupArticlesView.vue';
import GroupTaskSubmissionsView from '@/views/groupTaskSubmissions/GroupTaskSubmissionsView.vue';
import GroupTasksView from '@/views/groupTasks/GroupTasksView.vue';
import GroupTopicsView from '@/views/groupTopics/GroupTopicsView.vue';
import GroupsView from './GroupsView.vue';

const tabs: ITab[] = [
  { key: 'groups', label: 'Nhóm', permissions: [PERMISSIONS.VIEW_GROUPS] },
  { key: 'topics', label: 'Chủ đề', permissions: [PERMISSIONS.VIEW_GROUPS] },
  { key: 'articles', label: 'Bài viết', permissions: [PERMISSIONS.VIEW_GROUPS] },
  { key: 'tasks', label: 'Bài tập', permissions: [PERMISSIONS.VIEW_GROUPS] },
  { key: 'submissions', label: 'Bài nộp', permissions: [PERMISSIONS.VIEW_GROUPS] },
  { key: 'rooms', label: 'Phòng chat', permissions: [PERMISSIONS.VIEW_CHATS] },
  { key: 'messages', label: 'Tin nhắn', permissions: [PERMISSIONS.VIEW_CHATS] },
];
</script>
