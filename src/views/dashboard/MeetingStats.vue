<template>
  <template v-if="stats">
    <StatCards :cards="cards" />
    <DailyBarChart title="Meeting Sessions Per Day" :days="days" />
  </template>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import { Clock, HardDrive, Video } from 'lucide-vue-next';

import type { IMeetingStats } from '@/interfaces/meetings';
import { formatBytes, formatCount } from '@/utils/format';
import DailyBarChart from './DailyBarChart.vue';
import StatCards from './StatCards.vue';

const store = useStore();
const stats = computed<IMeetingStats | null>(() => store.state.meetings.stats);

const cards = computed(() => {
  const data = stats.value!;
  return [
    {
      label: 'Live Now', value: formatCount(data.liveMeetings, 'room'),
      note: formatCount(data.liveParticipants, 'participant'),
      icon: Video, background: 'bg-emerald-500/10', color: 'text-emerald-600',
    },
    {
      label: 'Meeting Minutes This Month', value: data.minutesThisMonth.toLocaleString('en-US'),
      note: `${formatCount(data.sessionsToday, 'session')} today`,
      icon: Clock, background: 'bg-[#1877F2]/10', color: 'text-[#1877F2]',
    },
    {
      label: 'Recording Storage', value: formatBytes(data.recordingsBytes),
      note: formatCount(data.recordingsCount, 'recording'),
      icon: HardDrive, background: 'bg-violet-500/10', color: 'text-violet-500',
    },
  ];
});

const days = computed(() => stats.value!.daily.map((day) => ({
  date: day.date,
  value: day.sessions,
  description: `${formatCount(day.sessions, 'session')}, ${formatCount(day.minutes, 'minute')}`,
})));

onMounted(() => {
  store.dispatch('meetings/findMeetingStatsAction').catch((error) => {
    console.error('Failed to load meeting statistics:', error);
  });
});
</script>
