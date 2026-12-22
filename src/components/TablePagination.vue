<template>
  <div class="flex justify-between items-center gap-2 w-full">
    <span class="text-neutral-500 text-sm leading-5">
      Showing page {{ page + 1 }} of {{ totalPages || 1 }}
    </span>
    <div class="flex items-center gap-1">
      <Button variant="outline" size="sm" class="gap-1" :disabled="page === 0" @click="emit('change', page - 1)">
        <ChevronLeft class="size-4" /> Previous
      </Button>

      <Button v-for="pageNumber in visiblePages" :key="pageNumber" size="sm" class="size-8"
        :variant="page === pageNumber - 1 ? 'default' : 'outline'"
        :class="page === pageNumber - 1 ? 'bg-[#1877F2] text-white hover:bg-[#1877F2]/90' : ''"
        @click="emit('change', pageNumber - 1)">
        {{ pageNumber }}
      </Button>

      <Button variant="outline" size="sm" class="gap-1" :disabled="page >= totalPages - 1"
        @click="emit('change', page + 1)">
        Next <ChevronRight class="size-4" />
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { Button } from '@/components/ui/button';

const props = defineProps<{
  // Counted from 0
  page: number;
  totalPages: number;
}>();

const emit = defineEmits<{ change: [page: number] }>();

const visiblePages = computed(() => {
  const total = props.totalPages || 1;
  const end = Math.min(total, Math.max(1, props.page - 1) + 4);
  const start = Math.max(1, end - 4);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
});
</script>
