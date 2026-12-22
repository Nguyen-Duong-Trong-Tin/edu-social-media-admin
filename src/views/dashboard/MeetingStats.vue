<template>
  <template v-if="stats">
    <div class="grid grid-cols-3 gap-6">
      <Card v-for="card in cards" :key="card.label" class="p-6 gap-4">
        <CardContent class="flex p-0 justify-between items-center">
          <div class="flex flex-col gap-1">
            <span class="text-neutral-500 text-sm leading-5">{{ card.label }}</span>
            <span class="font-bold text-2xl leading-8">{{ card.value }}</span>
            <span class="font-medium text-neutral-500 text-xs leading-4">{{ card.note }}</span>
          </div>
          <div class="size-12 rounded-xl flex justify-center items-center" :class="card.background">
            <component :is="card.icon" class="size-6" :class="card.color" />
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="p-6 gap-4">
      <CardHeader class="p-0 flex flex-col gap-1">
        <CardTitle class="text-base leading-6">Meeting Sessions Per Day</CardTitle>
        <CardDescription class="text-xs leading-4">Last 30 days</CardDescription>
      </CardHeader>
      <CardContent class="p-0 mt-4">
        <ChartContainer class="w-full h-[250px]" :config="{ sessions: { color: '#1877F2', label: 'Sessions' } }">
          <VisXYContainer :data="stats.daily" :yDomain="[0, maxSessions]" class="h-full">
            <VisGroupedBar :x="(d: IMeetingStatsDay, i: number) => i" :y="(d: IMeetingStatsDay) => d.sessions"
              color="#1877F2" :roundedCorners="4" :barMinHeight1Px="false" />
            <VisAxis type="x" :gridLine="false" :numTicks="8" :tickFormat="formatTick" />
            <VisAxis type="y" :numTicks="Math.min(4, maxSessions)" :tickFormat="formatCount" />
            <ChartTooltip :triggers="tooltipTriggers" />
          </VisXYContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  </template>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import { GroupedBar } from '@unovis/ts';
import { VisAxis, VisGroupedBar, VisXYContainer } from '@unovis/vue';
import { Clock, HardDrive, Video } from 'lucide-vue-next';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import type { IMeetingStats, IMeetingStatsDay } from '@/interfaces/meetings';
import { formatBytes } from '@/utils/format';

const store = useStore();
const stats = computed<IMeetingStats | null>(() => store.state.meetings.stats);

const count = (value: number, noun: string) => `${value.toLocaleString('en-US')} ${noun}${value === 1 ? '' : 's'}`;

const cards = computed(() => {
  const data = stats.value!;
  return [
    {
      label: 'Live Now', value: count(data.liveMeetings, 'room'), note: count(data.liveParticipants, 'participant'),
      icon: Video, background: 'bg-emerald-500/10', color: 'text-emerald-600',
    },
    {
      label: 'Meeting Minutes This Month', value: data.minutesThisMonth.toLocaleString('en-US'),
      note: `${count(data.sessionsToday, 'session')} today`,
      icon: Clock, background: 'bg-[#1877F2]/10', color: 'text-[#1877F2]',
    },
    {
      label: 'Recording Storage', value: formatBytes(data.recordingsBytes),
      note: count(data.recordingsCount, 'recording'),
      icon: HardDrive, background: 'bg-violet-500/10', color: 'text-violet-500',
    },
  ];
});

const maxSessions = computed(() => Math.max(1, ...(stats.value?.daily ?? []).map((day) => day.sessions)));

const formatDay = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const formatTick = (index: number) => {
  const day = stats.value?.daily[index];
  return day ? formatDay(day.date) : '';
};
const formatCount = (value: number) => (Number.isInteger(value) ? String(value) : '');

const tooltipTriggers = {
  [GroupedBar.selectors.bar]: (day: IMeetingStatsDay) =>
    `${formatDay(day.date)}: ${count(day.sessions, 'session')}, ${count(day.minutes, 'minute')}`,
};

onMounted(() => {
  store.dispatch('meetings/findMeetingStatsAction').catch((error) => {
    console.error('Failed to load meeting statistics:', error);
  });
});
</script>
