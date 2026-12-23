<template>
  <StatusBadge :status="live ? 'success' : 'neutral'" :text="live ? 'Đang họp' : 'Không họp'" />
</template>

<script setup lang="ts">
import StatusBadge from '@/components/common/StatusBadge.vue';

defineProps<{ live: boolean }>();
</script>
