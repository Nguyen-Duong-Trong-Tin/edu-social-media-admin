<template>
  <FactCard title="Kết bạn" :facts="facts" :error="error" />
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { findFriendshipStatsApi } from '@/apis/friendships';
import { useRemote } from '@/composables/useRemote';
import { formatNumber } from '@/utils/format';
import FactCard from './FactCard.vue';

const { data, error, load } = useRemote(findFriendshipStatsApi);
load();

const facts = computed(() => [
  {
    label: 'Cặp bạn bè', value: formatNumber(data.value?.totalFriendships),
    note: `${formatNumber(data.value?.newFriendshipsLast7Days)} cặp mới trong 7 ngày`,
  },
  { label: 'Lời mời đang chờ', value: formatNumber(data.value?.pendingRequests) },
  { label: 'Lượt chặn', value: formatNumber(data.value?.totalBlocks) },
]);
</script>
