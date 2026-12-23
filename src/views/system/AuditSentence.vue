<template>
  <span class="break-words">
    <strong class="font-medium text-neutral-900">{{ log.accountName }}</strong> {{ sentence.verb }}
    <strong v-if="sentence.target" class="font-medium text-neutral-900">{{ sentence.target }}</strong>{{ sentence.rest }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { IAuditLog } from '@/interfaces/auditLogs';
import { toAuditSentence } from '@/utils/auditSentence';

const props = defineProps<{ log: IAuditLog }>();
const sentence = computed(() => toAuditSentence(props.log));
</script>
