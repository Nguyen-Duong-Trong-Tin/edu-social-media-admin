<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
    :class="COLORS[tone]">
    <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

// Green: works. Grey: hidden or over. Red: locked or refused. Yellow: waits for somebody
type Status = 'active' | 'hidden' | 'locked' | 'pending' | 'success' | 'neutral' | 'danger' | 'info';

const props = defineProps<{ status: Status; text?: string }>();

const COLORS = {
  green: 'bg-emerald-50 text-emerald-700',
  grey: 'bg-neutral-100 text-neutral-600',
  red: 'bg-red-50 text-red-700',
  yellow: 'bg-amber-50 text-amber-800',
  blue: 'bg-blue-50 text-blue-700',
};

const STATUSES: Record<Status, { tone: keyof typeof COLORS; label: string }> = {
  active: { tone: 'green', label: 'Hoạt động' },
  hidden: { tone: 'grey', label: 'Đang ẩn' },
  locked: { tone: 'red', label: 'Bị khoá' },
  pending: { tone: 'yellow', label: 'Chờ xử lý' },
  success: { tone: 'green', label: '' },
  neutral: { tone: 'grey', label: '' },
  danger: { tone: 'red', label: '' },
  info: { tone: 'blue', label: '' },
};

const tone = computed(() => STATUSES[props.status].tone);
const label = computed(() => props.text ?? STATUSES[props.status].label);
</script>
