<template>
  <div class="flex flex-col gap-5 p-4 lg:p-8">
    <router-link to="/users" class="flex w-fit items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900">
      <ChevronLeft class="size-4" aria-hidden="true" /> Người dùng
    </router-link>

    <div v-if="!user" class="py-16 text-center text-neutral-500" role="status">
      <template v-if="isMissing">Không tìm thấy người dùng này, có thể đã bị xoá.</template>
      <template v-else-if="error">
        <p class="mb-3">{{ error }}</p>
        <Button variant="outline" size="sm" @click="loadUser">Thử lại</Button>
      </template>
      <template v-else>Đang tải…</template>
    </div>

    <template v-else>
      <section class="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <div class="flex flex-wrap items-start gap-4">
          <UserAvatar size="lg" :name="user.fullName" :src="user.avatar" />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="min-w-0 break-words text-2xl font-bold leading-8 text-neutral-900">{{ user.fullName }}</h1>
              <StatusBadge :status="user.isActive ? 'active' : 'locked'" />
            </div>
            <p class="break-words text-sm text-neutral-500">
              {{ user.email }} · Tham gia {{ formatDate(user.createdAt) }}
            </p>
            <p v-if="user.bio" class="mt-1 whitespace-pre-line break-words text-sm text-neutral-700">{{ user.bio }}</p>
          </div>
          <RowActions :label="`Thao tác với ${user.fullName}`" :actions="dialogs?.actionsFor(user) ?? []" />
        </div>

        <div v-if="!user.isActive" class="flex flex-wrap items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
          <Lock class="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
          <div class="min-w-0 flex-1 text-sm text-red-900">
            <p class="break-words font-medium">{{ user.lockedReason || 'Không ghi lý do khoá.' }}</p>
            <p class="text-red-800">{{ lockText }}</p>
          </div>
          <Button v-if="can(PERMISSIONS.LOCK_USERS)" size="sm" variant="outline" @click="dialogs?.openUnlock([user])">
            Mở khoá
          </Button>
        </div>

        <dl v-if="summary" class="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          <component :is="item.tab ? 'router-link' : 'div'" v-for="item in numbers" :key="item.label"
            :to="item.tab ? { query: { tab: item.tab } } : undefined"
            class="flex flex-col-reverse rounded-lg border border-neutral-100 px-3 py-2"
            :class="{ 'hover:border-primary hover:bg-blue-50/50': item.tab }">
            <dt class="text-xs text-neutral-500">{{ item.label }}</dt>
            <dd class="text-lg font-semibold" :class="item.isAlert ? 'text-red-700' : 'text-neutral-900'">
              {{ formatNumber(item.value) }}
            </dd>
          </component>
        </dl>
      </section>

      <DetailTabs :key="user.id" :tabs="TABS">
        <template #groups><UserGroups :userId="user.id" /></template>
        <template #posts><PostsTable kind="personal" :authorId="user.id" @changed="loadSummary" /></template>
        <template #friends><UserRelations :userId="user.id" kind="friends" /></template>
        <template #blocks><UserRelations :userId="user.id" kind="blocks" /></template>
        <template #reports><UserReports :userId="user.id" /></template>
        <template #history><AuditLogTable :key="historyKey" targetType="USER" :targetId="user.id" /></template>
      </DetailTabs>
    </template>

    <UserActionDialogs ref="dialogs" @changed="onChanged" @deleted="router.push('/users')" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ChevronLeft, Lock } from 'lucide-vue-next';

import { findUserByIdApi, findUserSummaryApi } from '@/apis/users';
import DetailTabs from '@/components/common/DetailTabs.vue';
import RowActions from '@/components/common/RowActions.vue';
import StatusBadge from '@/components/common/StatusBadge.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useRemote } from '@/composables/useRemote';
import type { ITab } from '@/interfaces/ui';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import PostsTable from '@/views/posts/PostsTable.vue';
import AuditLogTable from '@/views/system/AuditLogTable.vue';
import UserActionDialogs from './UserActionDialogs.vue';
import UserGroups from './UserGroups.vue';
import UserRelations from './UserRelations.vue';
import UserReports from './UserReports.vue';

const TABS: ITab[] = [
  { key: 'groups', label: 'Nhóm' },
  { key: 'posts', label: 'Bài viết', permissions: [PERMISSIONS.VIEW_POSTS] },
  { key: 'friends', label: 'Bạn bè' },
  { key: 'blocks', label: 'Đã chặn' },
  { key: 'reports', label: 'Báo cáo', permissions: [PERMISSIONS.VIEW_ABUSE_REPORTS] },
  { key: 'history', label: 'Lịch sử xử lý', permissions: [PERMISSIONS.VIEW_AUDIT_LOGS] },
];

const route = useRoute();
const router = useRouter();
const { can } = useAccount();
const dialogs = useTemplateRef('dialogs');

const id = ref(0);
const { data: user, error, isMissing, load: loadUser, clear: clearUser } = useRemote(() => findUserByIdApi(id.value));
const { data: summary, load: loadSummary, clear: clearSummary } = useRemote(() => findUserSummaryApi(id.value));
const historyKey = ref(0);

const lockText = computed(() => {
  const { lockedAt, lockedUntil, lockedByName } = user.value!;
  return [
    lockedUntil ? `Khoá đến ${formatDateTime(lockedUntil)}` : 'Khoá đến khi mở lại',
    lockedAt && `từ ${formatDateTime(lockedAt)}`,
    lockedByName && `bởi ${lockedByName}`,
  ].filter(Boolean).join(' · ');
});

const numbers = computed(() => {
  const value = summary.value!;
  const canSee = (tab: string) => (TABS.some(({ key, permissions }) =>
    key === tab && (permissions ?? []).every((code) => can(code))) ? tab : undefined);
  return [
    { label: 'Nhóm', value: value.groupCount, tab: 'groups' },
    { label: 'Bài viết', value: value.articleCount, tab: canSee('posts') },
    { label: 'Bạn bè', value: value.friendCount, tab: 'friends' },
    { label: 'Báo cáo đang chờ', value: value.openReportCount, tab: canSee('reports'), isAlert: value.openReportCount > 0 },
    { label: 'Bài đã nộp', value: value.submissionCount },
    { label: 'Cuộc họp đã tạo', value: value.hostedMeetingCount },
  ];
});

// The history has a new line then
const onChanged = () => {
  loadUser();
  loadSummary();
  historyKey.value++;
};

watch(() => route.params.id, (value) => {
  // Also runs when leaving the page, without an id
  if (!value) return;
  id.value = Number(value);
  clearUser();
  clearSummary();
  loadUser();
  loadSummary();
}, { immediate: true });
</script>
