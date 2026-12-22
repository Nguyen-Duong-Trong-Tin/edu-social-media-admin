<template>
  <div class="flex p-8 flex-col flex-1 gap-6">
    <div class="flex flex-col gap-1">
      <h1 class="font-bold text-2xl leading-8">Meetings</h1>
      <p class="text-neutral-500 text-sm leading-5">Every meeting on the platform, live ones included.</p>
    </div>

    <MeetingsTable :meetings="meetings" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useStore } from 'vuex';
import type { IMeeting } from '@/interfaces/meetings';
import MeetingsTable from './MeetingsTable.vue';

const store = useStore();

const meetings = computed<IMeeting[]>(() => store.state.meetings.meetings);
</script>
