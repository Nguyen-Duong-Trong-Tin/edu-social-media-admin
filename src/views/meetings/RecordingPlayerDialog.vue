<template>
  <DialogRoot :open="true" @update:open="emit('close')">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-[#1a2236]/60 backdrop-blur-sm" />
      <DialogContent aria-describedby=""
        class="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(960px,92vw)] rounded-xl bg-white p-6 shadow-2xl flex flex-col gap-4 outline-none">
        <div class="flex justify-between items-start gap-4">
          <div class="min-w-0">
            <DialogTitle class="font-semibold text-lg truncate">{{ recording.meetingTitle }}</DialogTitle>
            <p class="text-neutral-500 text-sm">
              {{ formatDateTime(recording.startedAt) }} · {{ formatDuration(recording.durationSeconds) }}
            </p>
          </div>
          <DialogClose as-child>
            <Button variant="ghost" size="icon" class="size-8 text-neutral-500" aria-label="Đóng">
              <X class="size-4" />
            </Button>
          </DialogClose>
        </div>

        <div class="aspect-video rounded-lg bg-black flex items-center justify-center text-sm text-white/70">
          <video v-if="url && !error" :src="url" controls autoplay class="size-full rounded-lg"
            @error="error = 'Không phát được video này.'" />
          <span v-else>{{ error || 'Đang tải…' }}</span>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { X } from 'lucide-vue-next';

import { findPlaybackUrlApi } from '@/apis/meetingRecordings';
import { Button } from '@/components/ui/button';
import type { IMeetingRecording } from '@/interfaces/meetingRecordings';
import { getErrorMessage } from '@/utils/errorMessage';
import { formatDateTime, formatDuration } from '@/utils/format';

const props = defineProps<{
  recording: IMeetingRecording;
}>();

const emit = defineEmits<{ close: [] }>();

const url = ref('');
const error = ref('');

// The link expires, so it is requested each time the player opens
onMounted(async () => {
  try {
    url.value = (await findPlaybackUrlApi(props.recording.id)).data.url;
  } catch (e) {
    error.value = getErrorMessage(e, 'Không tải được bản ghi này.');
  }
});
</script>
