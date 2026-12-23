<template>
  <div class="grid items-start gap-4 lg:grid-cols-[minmax(18rem,24rem)_1fr]">
    <section v-show="isWide || !current" aria-label="Danh sách báo cáo" :aria-busy="list.isLoading"
      class="rounded-xl border border-neutral-200 bg-white shadow-sm">
      <div class="flex flex-wrap gap-2 border-b border-neutral-100 p-3">
        <FilterSelect label="Loại nội dung" :options="TARGET_OPTIONS" :modelValue="list.filters.targetType"
          @update:modelValue="setFilter('targetType', $event)" />
        <FilterSelect v-if="isDone" label="Kết quả" :options="DONE_OPTIONS" :modelValue="list.filters.status"
          @update:modelValue="setFilter('status', $event)" />
      </div>
      <div v-if="list.error" role="alert" class="px-4 py-10 text-center text-sm text-neutral-600">
        <p class="mb-3">{{ list.error }}</p>
        <Button variant="outline" size="sm" @click="list.reload()">Thử lại</Button>
      </div>
      <p v-else-if="!list.items.length" class="px-4 py-10 text-center text-sm text-neutral-500" role="status">
        {{ list.isLoading ? 'Đang tải…' : isDone || list.isFiltered ? 'Không có mục nào.' : 'Không còn báo cáo nào đang chờ.' }}
      </p>
      <ul v-else class="divide-y divide-neutral-100 lg:max-h-[calc(100vh-20rem)] lg:overflow-y-auto">
        <li v-for="item in list.items" :key="toReportKey(item)">
          <router-link :to="linkTo(toReportKey(item))" :aria-current="toReportKey(item) === current ? 'true' : undefined"
            class="flex flex-col gap-1 px-4 py-3 text-sm hover:bg-neutral-50 aria-[current=true]:bg-blue-50">
            <span class="flex items-center justify-between gap-2 text-xs text-neutral-500">
              <span>{{ TARGET_LABELS[item.targetType] }}</span>
              <span class="whitespace-nowrap" :title="formatDateTime(item.firstReportedAt)">
                {{ isDone ? formatDateTime(item.lastReportedAt) : `Chờ ${formatAge(item.firstReportedAt)}` }}
              </span>
            </span>
            <span class="line-clamp-2 break-words font-medium text-neutral-900">
              {{ item.targetLabel || 'Nội dung không còn' }}
            </span>
            <span class="text-xs text-neutral-600">
              {{ formatNumber(item.reportCount) }} người báo cáo · {{ REASON_LABELS[item.topReason] }}
            </span>
          </router-link>
        </li>
      </ul>
      <div v-if="list.totalPages > 1" class="border-t border-neutral-100 px-4 py-3">
        <TablePagination :page="list.page" :totalPages="list.totalPages" :total="list.totalItems" @change="list.setPage" />
      </div>
    </section>

    <div v-if="target" class="flex min-w-0 flex-col gap-3">
      <router-link v-if="!isWide" :to="linkTo(null)"
        class="flex w-fit items-center gap-1 text-sm text-neutral-500 hover:text-neutral-900">
        <ChevronLeft class="size-4" aria-hidden="true" /> Danh sách
      </router-link>
      <ReportDetail :key="current ?? ''" :type="target.type" :id="target.id" @handled="openNext" />
    </div>
    <p v-else-if="isWide && !list.isLoading && list.items.length"
      class="rounded-xl border border-dashed border-neutral-300 py-16 text-center text-sm text-neutral-500">
      Chọn một mục để xem chi tiết.
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useMediaQuery } from '@vueuse/core';
import { ChevronLeft } from 'lucide-vue-next';

import { findReportsApi } from '@/apis/reports';
import TablePagination from '@/components/TablePagination.vue';
import FilterSelect from '@/components/common/FilterSelect.vue';
import { Button } from '@/components/ui/button';
import { useListQuery } from '@/composables/useListQuery';
import { formatAge, formatDateTime, formatNumber } from '@/utils/format';
import ReportDetail from './ReportDetail.vue';
import { parseReportKey, REASON_LABELS, STATUS_LABELS, TARGET_LABELS, toReportKey } from './constants';

const TARGET_OPTIONS = [
  { value: '', label: 'Mọi loại' },
  ...Object.entries(TARGET_LABELS).map(([value, label]) => ({ value, label })),
];
const DONE_OPTIONS = (['RESOLVED', 'DISMISSED'] as const).map((value) => ({ value, label: STATUS_LABELS[value] }));

// The queue on the left, what is reported on the right. On a narrow screen one of them at a time
const props = defineProps<{ isDone?: boolean }>();

const route = useRoute();
const router = useRouter();
const store = useStore();
const isWide = useMediaQuery('(min-width: 1024px)');

const list = useListQuery({
  fetcher: findReportsApi,
  filters: { targetType: '', status: props.isDone ? 'RESOLVED' : 'OPEN' },
});

const linkTo = (key: string | null) => {
  const query = { ...route.query };
  delete query.item;
  return { path: route.path, query: key ? { ...query, item: key } : query };
};

// The one in the URL. A wide screen has room for the first one meanwhile
const current = computed(() => {
  if (parseReportKey(route.query.item)) return String(route.query.item);
  const first = list.items[0];
  return isWide.value && first ? toReportKey(first) : null;
});
const target = computed(() => parseReportKey(current.value));

// What was open may not match the filter
const setFilter = async (key: 'targetType' | 'status', value: string) => {
  await router.replace(linkTo(null));
  list.setFilter(key, value);
};

const openNext = async () => {
  const index = list.items.findIndex((item) => toReportKey(item) === current.value);
  const next = index < 0 ? undefined : list.items[index + 1];
  store.dispatch('reports/countOpenAction').catch(() => undefined);
  if (next) {
    await router.replace(linkTo(toReportKey(next)));
    await list.reload();
  } else {
    // The first of what is left, which the list has to know first
    await list.reload();
    await router.replace(linkTo(null));
  }
};
</script>
