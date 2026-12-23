<template>
  <section class="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-sm">
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b border-neutral-200 text-left text-neutral-500">
          <th v-for="column in columns" :key="column.key" scope="col" class="whitespace-nowrap px-4 py-2.5 font-medium"
            :class="column.class">
            {{ column.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in rows" :key="index" class="border-b border-neutral-100 last:border-0"
          :class="{ 'cursor-pointer hover:bg-neutral-50': !!onRowClick, 'bg-blue-50/50': isSelected?.(row) }"
          @click="onRowClick?.(row)">
          <td v-for="column in columns" :key="column.key" class="px-4 py-2.5" :class="column.class">
            <slot :name="`cell-${column.key}`" :row="row">
              {{ (row as Record<string, unknown>)[column.key] ?? '—' }}
            </slot>
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td :colspan="columns.length" class="px-4 py-12 text-center text-neutral-500">{{ emptyText }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup lang="ts" generic="T extends object">
import type { IColumn } from '@/interfaces/ui';

// Rows that are all here already. DataTable asks the server for its rows, page by page
defineProps<{
  rows: T[];
  columns: IColumn[];
  emptyText: string;
  isSelected?: (row: T) => boolean;
  onRowClick?: (row: T) => void;
}>();
</script>
