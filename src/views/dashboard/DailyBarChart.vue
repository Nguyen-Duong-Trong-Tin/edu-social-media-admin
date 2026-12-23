<template>
  <ChartContainer class="h-64 w-full" :config="{ value: { color: COLOR, label: unit } }">
    <VisXYContainer :data="days" :yDomain="[0, max]" class="h-full">
      <VisGroupedBar :x="(d: IDailyValue, i: number) => i" :y="(d: IDailyValue) => d.value" :color="COLOR"
        :roundedCorners="4" :barMinHeight="0" />
      <VisAxis type="x" :gridLine="false" :numTicks="Math.min(8, days.length)" :tickFormat="formatTick" />
      <VisAxis type="y" :numTicks="Math.min(4, max)" :tickFormat="formatWhole" />
      <ChartTooltip :triggers="tooltipTriggers" />
    </VisXYContainer>
  </ChartContainer>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { GroupedBar } from '@unovis/ts';
import { VisAxis, VisGroupedBar, VisXYContainer } from '@unovis/vue';

import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { formatNumber } from '@/utils/format';

interface IDailyValue {
  // YYYY-MM-DD
  date: string;
  value: number;
}

const COLOR = '#1877F2';

const props = defineProps<{
  // Oldest first
  days: IDailyValue[];
  // After the number when pointing at a bar
  unit: string;
}>();

const max = computed(() => Math.max(1, ...props.days.map((day) => day.value)));

const formatDay = (date: string) => date.slice(5).split('-').reverse().join('/');
const formatTick = (index: number) => {
  const day = props.days[index];
  return day ? formatDay(day.date) : '';
};
const formatWhole = (value: number) => (Number.isInteger(value) ? formatNumber(value) : '');

const tooltipTriggers = {
  [GroupedBar.selectors.bar]: (day: IDailyValue) =>
    `${formatDay(day.date)}: ${formatNumber(day.value)} ${props.unit}`,
};
</script>
