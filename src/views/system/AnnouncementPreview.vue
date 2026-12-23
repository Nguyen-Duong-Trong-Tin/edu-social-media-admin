<template>
  <div class="flex items-start gap-3 rounded-md px-4 py-2.5 text-sm"
    :class="level === 'WARNING' ? 'bg-amber-100 text-amber-950' : 'bg-blue-50 text-blue-950'">
    <component :is="level === 'WARNING' ? TriangleAlert : Info" class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <div class="min-w-0 flex-1">
      <p class="break-words font-semibold">{{ title || 'Tiêu đề' }}</p>
      <p class="whitespace-pre-line break-words">{{ content || 'Nội dung' }}</p>
    </div>
    <X class="mt-0.5 size-4 shrink-0 opacity-60" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
import { Info, TriangleAlert, X } from 'lucide-vue-next';

import type { AnnouncementLevel } from '@/interfaces/announcements';

// Looks like AnnouncementBar of the user app
defineProps<{ title: string; content: string; level: AnnouncementLevel }>();
</script>
