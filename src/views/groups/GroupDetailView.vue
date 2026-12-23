<template>
  <div class="flex flex-col gap-5 p-4 lg:p-8">
    <router-link to="/groups" class="flex w-fit items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900">
      <ChevronLeft class="size-4" aria-hidden="true" /> Nhóm học
    </router-link>

    <div v-if="!group" class="py-16 text-center text-neutral-500" role="status">
      <template v-if="isMissing">Không tìm thấy nhóm này, có thể đã bị xoá.</template>
      <template v-else-if="error">
        <p class="mb-3">{{ error }}</p>
        <Button variant="outline" size="sm" @click="loadGroup">Thử lại</Button>
      </template>
      <template v-else>Đang tải…</template>
    </div>

    <template v-else>
      <section class="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <div class="flex flex-wrap items-start gap-4">
          <UserAvatar size="lg" :name="group.name" :src="group.avatar" />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="min-w-0 break-words text-2xl font-bold leading-8 text-neutral-900">{{ group.name }}</h1>
              <StatusBadge :status="group.isActive ? 'active' : 'hidden'" />
            </div>
            <p class="text-sm text-neutral-500">{{ group.groupTopicName }} · Tạo ngày {{ formatDate(group.createdAt) }}</p>
            <p v-if="group.description" class="mt-1 whitespace-pre-line break-words text-sm text-neutral-700">
              {{ group.description }}
            </p>
          </div>
          <RowActions :label="`Thao tác với ${group.name}`" :actions="dialogs?.actionsFor(group) ?? []" />
        </div>
      </section>

      <DetailTabs :key="group.id" :tabs="tabs">
        <template #members>
          <GroupMembers :groupId="group.id" :pendingCount="summary?.pendingMemberCount ?? 0" @changed="loadSummary" />
        </template>
        <template #posts><PostsTable kind="group" :groupId="group.id" @changed="loadSummary" /></template>
        <template #tasks><GroupTasks :groupId="group.id" @changed="loadSummary" /></template>
        <template #meetings><MeetingsTable :groupId="group.id" @changed="loadSummary" /></template>
        <template #rooms><GroupChatRooms :groupId="group.id" /></template>
      </DetailTabs>
    </template>

    <GroupActionDialogs ref="dialogs" @changed="loadGroup" @deleted="router.push('/groups')" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ChevronLeft } from 'lucide-vue-next';

import { findGroupByIdApi, findGroupSummaryApi } from '@/apis/groups';
import DetailTabs from '@/components/common/DetailTabs.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { Button } from '@/components/ui/button';
import { useRemote } from '@/composables/useRemote';
import type { ITab } from '@/interfaces/ui';
import { formatDate } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import MeetingsTable from '@/views/meetings/MeetingsTable.vue';
import PostsTable from '@/views/posts/PostsTable.vue';
import GroupActionDialogs from './GroupActionDialogs.vue';
import GroupChatRooms from './GroupChatRooms.vue';
import GroupMembers from './GroupMembers.vue';
import GroupTasks from './GroupTasks.vue';

const route = useRoute();
const router = useRouter();
const dialogs = useTemplateRef('dialogs');

const id = ref(0);
const {
  data: group, error, isMissing, load: loadGroup, clear: clearGroup,
} = useRemote(() => findGroupByIdApi(id.value));
const { data: summary, load: loadSummary, clear: clearSummary } = useRemote(() => findGroupSummaryApi(id.value));

// The numbers of the group are those on its tabs
const tabs = computed<ITab[]>(() => [
  { key: 'members', label: 'Thành viên', count: summary.value?.memberCount },
  { key: 'posts', label: 'Bài viết', count: summary.value?.articleCount },
  { key: 'tasks', label: 'Bài tập', count: summary.value?.taskCount },
  {
    key: 'meetings', label: 'Cuộc họp', count: summary.value?.meetingCount, permissions: [PERMISSIONS.VIEW_MEETINGS],
  },
  { key: 'rooms', label: 'Phòng chat', permissions: [PERMISSIONS.VIEW_CHATS] },
]);

watch(() => route.params.id, (value) => {
  // Also runs when leaving the page, without an id
  if (!value) return;
  id.value = Number(value);
  clearGroup();
  clearSummary();
  loadGroup();
  loadSummary();
}, { immediate: true });
</script>
