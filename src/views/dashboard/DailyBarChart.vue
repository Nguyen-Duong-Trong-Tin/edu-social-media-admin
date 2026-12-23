<template>
  <Card class="p-6 gap-4">
    <CardHeader class="p-0 flex flex-col gap-1">
      <CardTitle class="text-base leading-6">{{ title }}</CardTitle>
      <CardDescription class="text-xs leading-4">Last {{ days.length }} days</CardDescription>
    </CardHeader>
    <CardContent class="p-0 mt-4">
      <ChartContainer class="w-full h-[250px]" :config="{ value: { color: '#1877F2', label: title } }">
        <VisXYContainer :data="days" :yDomain="[0, max]" class="h-full">
          <VisGroupedBar :x="(d: IDailyValue, i: number) => i" :y="(d: IDailyValue) => d.value"
            color="#1877F2" :roundedCorners="4" :barMinHeight="0" />
          <VisAxis type="x" :gridLine="false" :numTicks="8" :tickFormat="formatTick" />
          <VisAxis type="y" :numTicks="Math.min(4, max)" :tickFormat="formatCount" />
          <ChartTooltip :triggers="tooltipTriggers" />
        </VisXYContainer>
      </ChartContainer>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { GroupedBar } from '@unovis/ts';
import { VisAxis, VisGroupedBar, VisXYContainer } from '@unovis/vue';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';

interface IDailyValue {
  // YYYY-MM-DD
  date: string;
  value: number;
  // Shown after the date when pointing at the bar
  description: string;
}

const props = defineProps<{
  title: string;
  days: IDailyValue[];
}>();

const max = computed(() => Math.max(1, ...props.days.map((day) => day.value)));

const formatDay = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const formatTick = (index: number) => {
  const day = props.days[index];
  return day ? formatDay(day.date) : '';
};
const formatCount = (value: number) => (Number.isInteger(value) ? String(value) : '');

const tooltipTriggers = {
  [GroupedBar.selectors.bar]: (day: IDailyValue) => `${formatDay(day.date)}: ${day.description}`,
};
</script>
