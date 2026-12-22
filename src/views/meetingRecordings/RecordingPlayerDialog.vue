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
            <Button variant="ghost" size="icon" class="size-8 text-neutral-500" aria-label="Close">
              <X class="size-4" />
            </Button>
          </DialogClose>
        </div>

        <div class="aspect-video rounded-lg bg-black flex items-center justify-center text-sm text-white/70">
          <video v-if="url && !error" :src="url" controls autoplay class="size-full rounded-lg"
            @error="error = 'The video could not be played.'" />
          <span v-else>{{ error || 'Loading...' }}</span>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useStore } from 'vuex';
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';
import { X } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';
import type { IMeetingRecording } from '@/interfaces/meetingRecordings';
import { formatDateTime, formatDuration } from '@/utils/format';
import { getMeetingErrorMessage } from '@/utils/meetingError';

const props = defineProps<{
  recording: IMeetingRecording;
}>();

const emit = defineEmits<{ close: [] }>();

const store = useStore();
const url = ref('');
const error = ref('');

// The link expires, so it is requested each time the player opens
onMounted(async () => {
  try {
    url.value = (await store.dispatch('meetingRecordings/findPlaybackUrlAction', { id: props.recording.id })).url;
  } catch (e) {
    error.value = getMeetingErrorMessage(e, 'Failed to load the recording.');
  }
});
</script>
