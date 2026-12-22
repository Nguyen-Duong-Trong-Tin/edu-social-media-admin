<template>
  <Badge variant="secondary"
    :class="live ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'">
    {{ live ? 'Live' : 'Not live' }}
  </Badge>
</template>

<script setup lang="ts">
import { Badge } from '@/components/ui/badge';

defineProps<{ live: boolean }>();
</script>
