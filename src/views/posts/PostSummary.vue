<template>
  <div class="flex items-center gap-3">
    <img v-if="thumbnail && !isBroken" :src="thumbnail" alt="" loading="lazy"
      class="size-10 shrink-0 rounded-md bg-neutral-100 object-cover" @error="isBroken = true" />
    <span class="line-clamp-2 min-w-0 break-words text-neutral-900">{{ text || 'Không có chữ' }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { parseMedia } from '@/utils/media';

const props = defineProps<{ text: string | null; images: string | null }>();

const isBroken = ref(false);
const thumbnail = computed(() => parseMedia(props.images)[0]);
watch(thumbnail, () => { isBroken.value = false; });
</script>
