<template>
  <FactCard title="Cuộc họp" :facts="facts" :error="error" />
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { findMeetingStatsApi } from '@/apis/meetings';
import { useRemote } from '@/composables/useRemote';
import { formatBytes, formatNumber } from '@/utils/format';
import FactCard from './FactCard.vue';

const { data, error, load } = useRemote(findMeetingStatsApi);
load();

const facts = computed(() => [
  {
    label: 'Đang họp', value: `${formatNumber(data.value?.liveMeetings)} phòng`,
    note: `${formatNumber(data.value?.liveParticipants)} người trong phòng`,
  },
  {
    label: 'Thời gian họp tháng này', value: `${formatNumber(data.value?.minutesThisMonth)} phút`,
    note: `${formatNumber(data.value?.sessionsToday)} buổi hôm nay`,
  },
  {
    label: 'Dung lượng bản ghi', value: formatBytes(data.value?.recordingsBytes),
    note: `${formatNumber(data.value?.recordingsCount)} bản ghi`,
  },
]);
</script>
