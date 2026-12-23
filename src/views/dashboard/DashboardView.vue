<template>
  <div class="flex flex-col gap-6 p-4 lg:p-8">
    <PageHeader title="Tổng quan">
      <div role="group" aria-label="Kỳ thống kê" class="flex rounded-md border border-neutral-200 bg-white p-0.5">
        <button v-for="option in PERIODS" :key="option" type="button" :aria-pressed="days === option"
          class="rounded px-3 py-1.5 text-sm"
          :class="days === option ? 'bg-primary text-primary-foreground' : 'text-neutral-600 hover:text-neutral-900'"
          @click="setDays(option)">
          {{ option }} ngày
        </button>
      </div>
    </PageHeader>

    <div v-if="error" role="alert" class="rounded-xl border border-neutral-200 bg-white py-12 text-center text-neutral-600">
      <p class="mb-3">{{ error }}</p>
      <Button variant="outline" size="sm" @click="load">Thử lại</Button>
    </div>

    <div v-else class="flex flex-col gap-6 transition-opacity" :class="{ 'opacity-60': isLoading }" :aria-busy="isLoading">
      <section v-if="canSeeTodo" aria-labelledby="todo-title">
        <h2 id="todo-title" class="mb-2 text-base font-semibold text-neutral-900">Việc cần xử lý</h2>
        <p v-if="overview && !todo.length"
          class="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white p-4 text-sm text-neutral-600">
          <CircleCheck class="size-4 text-emerald-600" aria-hidden="true" /> Không có việc nào đang chờ
        </p>
        <div v-else class="grid gap-3 md:grid-cols-3">
          <router-link v-for="item in todo" :key="item.label" :to="item.to"
            class="group flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 hover:border-amber-400">
            <component :is="item.icon" class="size-5 shrink-0 text-amber-700" aria-hidden="true" />
            <span class="min-w-0 flex-1 text-sm text-amber-950">
              <strong class="text-lg font-semibold">{{ formatNumber(item.count) }}</strong> {{ item.label }}
            </span>
            <ChevronRight class="size-4 text-amber-700 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </router-link>
        </div>
      </section>

      <section v-if="totals.length" class="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Số liệu">
        <router-link v-for="item in totals" :key="item.label" :to="item.to"
          class="flex flex-col gap-1 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm hover:border-neutral-400">
          <span class="flex items-center gap-2 text-sm text-neutral-500">
            <component :is="item.icon" class="size-4" aria-hidden="true" /> {{ item.label }}
          </span>
          <span class="text-2xl font-bold text-neutral-900">{{ formatNumber(item.total) }}</span>
          <span class="text-xs text-neutral-500">
            {{ formatNumber(item.new) }} mới trong {{ days }} ngày
            <span v-if="item.change !== null" class="whitespace-nowrap font-medium" :class="changeColor(item.change)"
              :title="`So với ${days} ngày trước đó`">
              {{ formatChange(item.change) }}
            </span>
          </span>
        </router-link>
      </section>

      <section v-if="metrics.length && metric" class="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold text-neutral-900">{{ metric.title }} mỗi ngày</h2>
          <FilterSelect label="Loại số liệu" :options="metrics" :modelValue="metric.value"
            @update:modelValue="chosenMetric = $event" />
        </div>
        <DailyBarChart :days="chartDays" :unit="metric.unit" />
      </section>
    </div>

    <div class="grid gap-6 xl:grid-cols-2">
      <MeetingStats v-if="can(PERMISSIONS.VIEW_MEETINGS)" />
      <FriendshipStats v-if="can(PERMISSIONS.VIEW_USERS)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ChevronRight, CircleCheck, Flag, LockOpen, Newspaper, UserPlus, UserRound, Users, Video,
} from 'lucide-vue-next';

import { findOverviewApi } from '@/apis/overview';
import FilterSelect from '@/components/common/FilterSelect.vue';
import PageHeader from '@/components/common/PageHeader.vue';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/composables/useAccount';
import { useRemote } from '@/composables/useRemote';
import type { OverviewMetric } from '@/interfaces/overview';
import { formatNumber } from '@/utils/format';
import { PERMISSIONS } from '@/utils/permission';
import DailyBarChart from './DailyBarChart.vue';
import FriendshipStats from './FriendshipStats.vue';
import MeetingStats from './MeetingStats.vue';

const PERIODS = [7, 30, 90];
const METRICS: { value: OverviewMetric; label: string; title: string; unit: string }[] = [
  { value: 'users', label: 'Người dùng', title: 'Người dùng mới', unit: 'người dùng mới' },
  { value: 'articles', label: 'Bài viết', title: 'Bài viết mới', unit: 'bài viết' },
  { value: 'meetings', label: 'Cuộc họp', title: 'Cuộc họp', unit: 'cuộc họp' },
];

const { can, canAny } = useAccount();
const days = ref(30);
const chosenMetric = ref<string>('users');
const { data: overview, error, isLoading, load } = useRemote(() => findOverviewApi(days.value));
load();

const setDays = (value: number) => {
  days.value = value;
  load();
};

const canSeeTodo = computed(() =>
  canAny([PERMISSIONS.VIEW_ABUSE_REPORTS, PERMISSIONS.VIEW_GROUPS, PERMISSIONS.VIEW_USERS]));

// The cards open the list with exactly these rows
const todo = computed(() => {
  const { openReports, pendingMembers, expiringLocks } = overview.value?.todo ?? {};
  return [
    { count: openReports, label: 'báo cáo chờ xử lý', icon: Flag, to: '/reports' },
    { count: pendingMembers, label: 'người chờ vào nhóm', icon: UserPlus, to: '/groups?hasPendingMembers=true' },
    {
      count: expiringLocks, label: 'tài khoản sắp hết hạn khoá', icon: LockOpen,
      to: '/users?isActive=false&sort=lockedUntil,asc',
    },
  ].filter((item) => !!item.count);
});

const totals = computed(() => {
  const { users, groups, articles, meetings } = overview.value?.totals ?? {};
  return [
    { label: 'Người dùng', icon: UserRound, to: '/users', data: users },
    { label: 'Nhóm học', icon: Users, to: '/groups', data: groups },
    { label: 'Bài viết', icon: Newspaper, to: '/posts', data: articles },
    { label: 'Cuộc họp', icon: Video, to: '/meetings', data: meetings },
  ].flatMap(({ data, ...item }) => (data ? [{ ...item, ...data }] : []));
});

const formatChange = (change: number) =>
  `${change > 0 ? '▲' : change < 0 ? '▼' : '='} ${Math.abs(change).toLocaleString('vi-VN')}%`;
const changeColor = (change: number) =>
  change > 0 ? 'text-emerald-700' : change < 0 ? 'text-red-700' : 'text-neutral-500';

// Only what the account may see has numbers
const metrics = computed(() =>
  METRICS.filter(({ value }) => overview.value?.daily?.some((day) => day[value] !== null)));
const metric = computed(() => metrics.value.find(({ value }) => value === chosenMetric.value) ?? metrics.value[0]);
const chartDays = computed(() => (overview.value?.daily ?? []).map((day) => ({
  date: day.date, value: metric.value ? day[metric.value.value] ?? 0 : 0,
})));
</script>
