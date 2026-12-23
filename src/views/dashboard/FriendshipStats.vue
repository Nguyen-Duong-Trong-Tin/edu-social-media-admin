<template>
  <template v-if="stats">
    <StatCards :cards="cards" />
    <DailyBarChart title="Accepted Friend Requests Per Day" :days="days" />
  </template>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import { Ban, UserPlus, Users } from 'lucide-vue-next';

import type { IFriendshipStats } from '@/interfaces/friendships';
import { formatCount } from '@/utils/format';
import DailyBarChart from './DailyBarChart.vue';
import StatCards from './StatCards.vue';

const store = useStore();
const stats = computed<IFriendshipStats | null>(() => store.state.friendships.stats);

const cards = computed(() => {
  const data = stats.value!;
  return [
    {
      label: 'New Friendships', value: data.newFriendshipsLast7Days.toLocaleString('en-US'), note: 'Last 7 days',
      icon: UserPlus, background: 'bg-emerald-500/10', color: 'text-emerald-600',
    },
    {
      label: 'Total Friendships', value: data.totalFriendships.toLocaleString('en-US'),
      note: formatCount(data.pendingRequests, 'pending request'),
      icon: Users, background: 'bg-[#1877F2]/10', color: 'text-[#1877F2]',
    },
    {
      label: 'Blocks', value: data.totalBlocks.toLocaleString('en-US'), note: 'Between users',
      icon: Ban, background: 'bg-rose-500/10', color: 'text-rose-500',
    },
  ];
});

const days = computed(() => stats.value!.daily.map((day) => ({
  date: day.date,
  value: day.accepted,
  description: formatCount(day.accepted, 'accepted request'),
})));

onMounted(() => {
  store.dispatch('friendships/findFriendshipStatsAction').catch((error) => {
    console.error('Failed to load friendship statistics:', error);
  });
});
</script>
