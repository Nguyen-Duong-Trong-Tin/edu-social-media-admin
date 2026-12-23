import { computed, reactive, ref, watch, type Ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDebounceFn } from '@vueuse/core';

import type { IResponse, IResponseSpecification } from '@/interfaces';
import { getErrorMessage } from '@/utils/errorMessage';

import { SEARCH_DELAY_MS } from './useRemoteSearch';

export interface IListQueryOptions<T, F extends Record<string, string>> {
  fetcher: (params: Record<string, unknown>) => Promise<IResponse<IResponseSpecification<T[]>>>;
  // Their names, in the URL and in the request, with the values that mean "not filtered"
  filters?: F;
  // e.g. "createdAt,desc"
  sort?: string;
  size?: number;
  // Inside a dialog or a panel: the URL belongs to the page below it
  isLocal?: boolean;
}

const first = (value: unknown) => String((Array.isArray(value) ? value[0] : value) ?? '');

// A list whose search, filters, order and page live in the URL, so that reloading or sharing it shows the same rows
export const useListQuery = <T, F extends Record<string, string> = Record<never, string>>(
  options: IListQueryOptions<T, F>,
) => {
  const route = useRoute();
  const router = useRouter();
  const path = route.path;
  const defaults = { ...(options.filters ?? {}) } as F;
  const defaultSort = options.sort ?? '';

  const readUrl = () => {
    const query = options.isLocal ? {} : route.query;
    return {
      page: Math.max(0, (Number.parseInt(first(query.page), 10) || 1) - 1),
      keyword: first(query.q),
      sort: first(query.sort) || defaultSort,
      filters: Object.fromEntries(
        Object.entries(defaults).map(([key, value]) => [key, first(query[key]) || value])) as F,
    };
  };

  const state = reactive(readUrl()) as ReturnType<typeof readUrl>;
  // What is typed, ahead of the keyword that was searched
  const keyword = ref(state.keyword);
  const items = ref([]) as Ref<T[]>;
  const totalItems = ref(0);
  const totalPages = ref(0);
  const isLoading = ref(true);
  const error = ref('');
  let latest = 0;

  const isFiltered = computed(() =>
    !!state.keyword || Object.entries(state.filters).some(([key, value]) => value !== defaults[key]));

  // What is requested, without paging: also the filter of an export
  const params = () => ({
    ...(state.keyword ? { keyword: state.keyword } : {}),
    ...Object.fromEntries(Object.entries(state.filters).filter(([, value]) => value !== '')),
  });

  const load = async () => {
    const id = ++latest;
    isLoading.value = true;
    try {
      const { data } = await options.fetcher({
        ...params(), page: state.page, size: options.size ?? 20, ...(state.sort ? { sort: state.sort } : {}),
      });
      if (id !== latest) return;
      // The last row of the last page may be gone
      if (!data.items.length && state.page > 0 && state.page >= data.totalPages) {
        change({ page: Math.max(0, data.totalPages - 1) });
        return;
      }
      items.value = data.items;
      totalItems.value = data.totalItems;
      totalPages.value = data.totalPages;
      error.value = '';
      isLoading.value = false;
    } catch (cause) {
      if (id !== latest) return;
      error.value = getErrorMessage(cause);
      isLoading.value = false;
    }
  };

  const writeUrl = () => {
    if (options.isLocal) return;
    const query = { ...route.query };
    const set = (key: string, value: string, unset: string) => {
      if (value === unset) delete query[key];
      else query[key] = value;
    };
    set('page', String(state.page + 1), '1');
    set('q', state.keyword, '');
    set('sort', state.sort, defaultSort);
    Object.entries(state.filters).forEach(([key, value]) => set(key, value, defaults[key] ?? ''));
    router.replace({ path, query });
  };

  const change = (next: Partial<ReturnType<typeof readUrl>>) => {
    Object.assign(state, next);
    writeUrl();
    load();
  };

  const searchLater = useDebounceFn(() => {
    const typed = keyword.value.trim();
    if (route.path === path && typed !== state.keyword) change({ keyword: typed, page: 0 });
  }, SEARCH_DELAY_MS);
  watch(keyword, searchLater);

  // The back button, or a link to this page
  watch(() => route.query, () => {
    if (options.isLocal || route.path !== path) return;
    const next = readUrl();
    if (JSON.stringify(next) === JSON.stringify(state)) return;
    Object.assign(state, next);
    keyword.value = next.keyword;
    load();
  });

  load();

  return reactive({
    keyword,
    items,
    totalItems,
    totalPages,
    isLoading,
    error,
    isFiltered,
    page: computed(() => state.page),
    size: options.size ?? 20,
    sort: computed(() => state.sort),
    filters: computed(() => state.filters),
    params,
    reload: load,
    setKeyword: (text: string) => { keyword.value = text; },
    setPage: (page: number) => change({ page }),
    setSort: (sort: string) => change({ sort, page: 0 }),
    setFilter: (key: keyof F & string, value: string) =>
      change({ filters: { ...state.filters, [key]: value }, page: 0 }),
    reset: () => {
      keyword.value = '';
      change({ keyword: '', filters: { ...defaults }, page: 0 });
    },
  });
};

// What DataTable needs of it
export interface IListQuery<T> {
  keyword: string;
  items: T[];
  totalItems: number;
  totalPages: number;
  isLoading: boolean;
  error: string;
  isFiltered: boolean;
  page: number;
  size: number;
  sort: string;
  reload: () => Promise<void>;
  // Searches a moment after the last call
  setKeyword: (text: string) => void;
  setPage: (page: number) => void;
  setSort: (sort: string) => void;
  reset: () => void;
}
