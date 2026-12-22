<template>
  <div class="flex p-8 flex-col flex-1 gap-6">
    <div class="flex flex-col gap-1">
      <h1 class="font-bold text-2xl leading-8">Meeting recordings</h1>
      <p class="text-neutral-500 text-sm leading-5">Watch, download or delete the recorded meetings.</p>
    </div>

    <MeetingRecordingsTable />
  </div>
</template>

<script setup lang="ts">
import MeetingRecordingsTable from './MeetingRecordingsTable.vue';
</script>
