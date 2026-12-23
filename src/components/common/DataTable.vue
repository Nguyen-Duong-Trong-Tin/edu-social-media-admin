<template>
  <section class="rounded-xl border border-neutral-200 bg-white shadow-sm">
    <div class="flex flex-wrap items-center gap-2 p-4">
      <div v-if="searchPlaceholder" class="relative w-full sm:w-72">
        <Search class="size-4 top-1/2 -translate-y-1/2 text-neutral-400 absolute left-3" aria-hidden="true" />
        <input :value="list.keyword" type="search" :placeholder="searchPlaceholder" :aria-label="searchPlaceholder"
          class="h-9 w-full rounded-md border border-input bg-white pl-9 pr-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          @input="list.setKeyword(($event.target as HTMLInputElement).value)" />
      </div>
      <slot name="filters" />
      <Button v-if="list.isFiltered" variant="ghost" size="sm" class="text-neutral-500" @click="list.reset()">
        <X class="size-4" /> Bỏ lọc
      </Button>
      <div v-if="$slots.actions" class="ml-auto flex items-center gap-2">
        <slot name="actions" />
      </div>
    </div>

    <div v-if="selected.length" class="flex flex-wrap items-center gap-2 border-y border-blue-100 bg-blue-50 px-4 py-2">
      <span class="text-sm font-medium text-blue-900" role="status">Đã chọn {{ selected.length }}</span>
      <slot name="bulk" :ids="selected" :clear="clearSelection" />
      <Button variant="ghost" size="sm" class="ml-auto" @click="clearSelection">Bỏ chọn</Button>
    </div>

    <div class="relative overflow-x-auto border-t border-neutral-100" :aria-busy="list.isLoading">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-neutral-200 text-left text-neutral-500">
            <th v-if="selectable" scope="col" class="w-10 px-4 py-2.5">
              <input type="checkbox" class="size-4 align-middle accent-[hsl(var(--primary))]"
                aria-label="Chọn cả trang" :checked="isPageSelected" :indeterminate="!!selected.length && !isPageSelected"
                :disabled="!list.items.length" @change="togglePage" />
            </th>
            <th v-for="column in columns" :key="column.key" scope="col"
              class="px-4 py-2.5 font-medium whitespace-nowrap" :class="column.class" :aria-sort="ariaSort(column)">
              <button v-if="column.sortBy" type="button" class="inline-flex items-center gap-1 hover:text-neutral-900"
                @click="toggleSort(column.sortBy)">
                {{ column.label }}
                <component :is="sortIcon(column.sortBy)" class="size-3.5" aria-hidden="true" />
              </button>
              <template v-else>{{ column.label }}</template>
            </th>
            <th v-if="$slots.actionsCell" scope="col" class="w-12 px-4 py-2.5"><span class="sr-only">Thao tác</span></th>
          </tr>
        </thead>
        <tbody>
          <template v-if="list.isLoading && !list.items.length">
            <tr v-for="row in 5" :key="row" class="border-b border-neutral-100">
              <td :colspan="columnCount" class="px-4 py-3.5">
                <div class="h-4 rounded bg-neutral-100 animate-pulse" :style="{ width: `${90 - row * 9}%` }" />
              </td>
            </tr>
          </template>
          <tr v-else-if="list.error">
            <td :colspan="columnCount" class="px-4 py-12 text-center" role="alert">
              <p class="mb-3 text-neutral-600">{{ list.error }}</p>
              <Button variant="outline" size="sm" @click="list.reload()">Thử lại</Button>
            </td>
          </tr>
          <tr v-else-if="!list.items.length">
            <td :colspan="columnCount" class="px-4 py-12 text-center text-neutral-500">
              {{ list.isFiltered ? 'Không có kết quả nào khớp với bộ lọc.' : emptyText }}
            </td>
          </tr>
          <template v-else>
            <tr v-for="(row, index) in list.items" :key="rowKey(row)"
              class="border-b border-neutral-100 last:border-0 hover:bg-neutral-50 transition-opacity"
              :class="{ 'opacity-60': list.isLoading, 'bg-blue-50/50': isSelected(row), 'cursor-pointer': !!onRowClick }"
              @click="clickRow($event, row)">
              <td v-if="selectable" class="px-4 py-2.5">
                <input type="checkbox" class="size-4 align-middle accent-[hsl(var(--primary))]"
                  :aria-label="`Chọn dòng ${index + 1}`" :checked="isSelected(row)" @change="toggleRow(row)" />
              </td>
              <td v-for="column in columns" :key="column.key" class="px-4 py-2.5 align-middle" :class="column.class">
                <slot :name="`cell-${column.key}`" :row="row" :index="index">
                  {{ (row as Record<string, unknown>)[column.key] ?? '—' }}
                </slot>
              </td>
              <td v-if="$slots.actionsCell" class="px-4 py-1.5 text-right whitespace-nowrap">
                <slot name="actionsCell" :row="row" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div v-if="!list.error" class="border-t border-neutral-100 px-4 py-3">
      <TablePagination :page="list.page" :totalPages="list.totalPages" :total="list.totalItems"
        @change="list.setPage" />
    </div>
  </section>
</template>

<script setup lang="ts" generic="T extends object">
import { computed, ref, watch } from 'vue';
import { ArrowDown, ArrowUp, ArrowUpDown, Search, X } from 'lucide-vue-next';

import { Button } from '@/components/ui/button';
import TablePagination from '@/components/TablePagination.vue';
import type { IListQuery } from '@/composables/useListQuery';
import type { IColumn } from '@/interfaces/ui';

const props = withDefaults(defineProps<{
  list: IListQuery<T>;
  columns: IColumn[];
  // Without it there is no search box
  searchPlaceholder?: string;
  emptyText?: string;
  selectable?: boolean;
  // Only a number can be selected
  rowKey?: (row: T) => number | string;
  // For the mouse only: a cell also needs a button or a link that does the same
  onRowClick?: (row: T) => void;
}>(), {
  searchPlaceholder: '',
  emptyText: 'Chưa có dữ liệu.',
  rowKey: (row: T) => (row as unknown as { id: number }).id,
  onRowClick: undefined,
});

defineSlots<{
  filters?: () => unknown;
  actions?: () => unknown;
  bulk?: (props: { ids: number[]; clear: () => void }) => unknown;
  actionsCell?: (props: { row: T }) => unknown;
  [cell: `cell-${string}`]: (props: { row: T; index: number }) => unknown;
}>();

const selected = ref<number[]>([]);

const columnCount = computed(() => props.columns.length + 2);

const idOf = (row: T) => Number(props.rowKey(row));
const isSelected = (row: T) => selected.value.includes(idOf(row));
const isPageSelected = computed(() => !!props.list.items.length && props.list.items.every(isSelected));

const clearSelection = () => { selected.value = []; };
const togglePage = () => { selected.value = isPageSelected.value ? [] : props.list.items.map(idOf); };
const toggleRow = (row: T) => {
  selected.value = isSelected(row)
    ? selected.value.filter((id) => id !== idOf(row)) : [...selected.value, idOf(row)];
};

const clickRow = ({ target }: MouseEvent, row: T) => {
  if (!(target as Element).closest('a, button, input, select')) props.onRowClick?.(row);
};

// Nobody should act on rows they no longer see
watch(() => props.list.items, (items) => {
  const ids = items.map(idOf);
  selected.value = selected.value.filter((id) => ids.includes(id));
});

const directionOf = (field: string) =>
  props.list.sort === `${field},asc` ? 'asc' : props.list.sort === `${field},desc` ? 'desc' : null;
const toggleSort = (field: string) =>
  props.list.setSort(`${field},${directionOf(field) === 'asc' ? 'desc' : 'asc'}`);
const sortIcon = (field: string) => ({ asc: ArrowUp, desc: ArrowDown, none: ArrowUpDown })[directionOf(field) ?? 'none'];
const ariaSort = (column: IColumn) => {
  if (!column.sortBy) return undefined;
  return ({ asc: 'ascending', desc: 'descending', none: 'none' } as const)[directionOf(column.sortBy) ?? 'none'];
};
</script>
