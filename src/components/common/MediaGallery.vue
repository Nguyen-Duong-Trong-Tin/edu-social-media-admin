<template>
  <div v-if="imageUrls.length || videoUrls.length" class="grid grid-cols-2 gap-2">
    <a v-for="url in imageUrls" :key="url" :href="url" target="_blank" rel="noopener noreferrer"
      class="block overflow-hidden rounded-lg bg-neutral-100">
      <img :src="url" alt="Ảnh đính kèm" loading="lazy" class="aspect-square w-full object-cover" />
    </a>
    <video v-for="url in videoUrls" :key="url" :src="url" controls preload="metadata"
      class="col-span-2 max-h-96 w-full rounded-lg bg-black" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { parseMedia } from '@/utils/media';

const props = defineProps<{ images: string | null; videos: string | null }>();

const imageUrls = computed(() => parseMedia(props.images));
const videoUrls = computed(() => parseMedia(props.videos));
</script>
