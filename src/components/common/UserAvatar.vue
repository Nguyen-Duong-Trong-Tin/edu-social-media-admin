<template>
  <img v-if="src && !isBroken" :src="src" alt="" class="shrink-0 rounded-full object-cover bg-neutral-100"
    :class="sizeClass" @error="isBroken = true" />
  <span v-else aria-hidden="true"
    class="shrink-0 rounded-full inline-flex items-center justify-center font-semibold select-none"
    :class="[sizeClass, color]">
    {{ initial }}
  </span>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = withDefaults(defineProps<{
  name?: string | null;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
}>(), { name: '', src: null, size: 'md' });

const COLORS = [
  'bg-blue-100 text-blue-800', 'bg-emerald-100 text-emerald-800', 'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800', 'bg-violet-100 text-violet-800', 'bg-cyan-100 text-cyan-800',
];

const isBroken = ref(false);
watch(() => props.src, () => { isBroken.value = false; });

// Vietnamese names end with the given name
const initial = computed(() => (props.name?.trim().split(/\s+/).pop()?.charAt(0) ?? '?').toUpperCase());
const color = computed(() => {
  const sum = [...(props.name ?? '')].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return COLORS[sum % COLORS.length];
});
const sizeClass = computed(() =>
  ({ sm: 'size-7 text-xs', md: 'size-9 text-sm', lg: 'size-16 text-2xl' })[props.size]);
</script>
