<template>
  <nav class="flex flex-wrap justify-between items-center gap-2 w-full" aria-label="Phân trang">
    <span class="text-neutral-500 text-sm leading-5">
      <template v-if="total !== undefined">Tổng {{ total.toLocaleString('vi-VN') }} · </template>Trang {{ page + 1 }}/{{
        totalPages || 1 }}
    </span>
    <div v-if="totalPages > 1" class="flex items-center gap-1">
      <Button variant="outline" size="sm" :disabled="page === 0" @click="emit('change', page - 1)">
        <ChevronLeft class="size-4" /> Trước
      </Button>

      <Button v-for="pageNumber in visiblePages" :key="pageNumber" size="sm" class="size-8 hidden sm:inline-flex"
        :variant="page === pageNumber - 1 ? 'default' : 'outline'"
        :aria-current="page === pageNumber - 1 ? 'page' : undefined" :aria-label="`Trang ${pageNumber}`"
        @click="emit('change', pageNumber - 1)">
        {{ pageNumber }}
      </Button>

      <Button variant="outline" size="sm" :disabled="page >= totalPages - 1" @click="emit('change', page + 1)">
        Sau <ChevronRight class="size-4" />
      </Button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { Button } from '@/components/ui/button';

const props = defineProps<{
  // Counted from 0
  page: number;
  totalPages: number;
  total?: number;
}>();

const emit = defineEmits<{ change: [page: number] }>();

const visiblePages = computed(() => {
  const total = props.totalPages || 1;
  const end = Math.min(total, Math.max(1, props.page - 1) + 4);
  const start = Math.max(1, end - 4);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
});
</script>
