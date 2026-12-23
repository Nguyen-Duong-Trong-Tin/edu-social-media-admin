import { ref, watch, type Ref } from 'vue';
import { useDebounceFn } from '@vueuse/core';

import { getErrorMessage } from '@/utils/errorMessage';

export const SEARCH_DELAY_MS = 300;

// Results always belong to the text in the box: an answer that comes late, for an older text, is dropped
export const useRemoteSearch = <T>(search: (q: string) => Promise<T[]>, minLength = 0) => {
  const keyword = ref('');
  const results = ref([]) as Ref<T[]>;
  const isLoading = ref(false);
  const error = ref('');
  let latest = 0;

  const run = async () => {
    const id = ++latest;
    const q = keyword.value.trim();
    if (q.length < minLength) {
      isLoading.value = false;
      results.value = [];
      return;
    }
    isLoading.value = true;
    error.value = '';
    try {
      const found = await search(q);
      if (id === latest) results.value = found;
    } catch (cause) {
      if (id === latest) {
        results.value = [];
        error.value = getErrorMessage(cause);
      }
    } finally {
      if (id === latest) isLoading.value = false;
    }
  };

  const runLater = useDebounceFn(run, SEARCH_DELAY_MS);
  watch(keyword, () => {
    latest++;
    isLoading.value = keyword.value.trim().length >= minLength;
    runLater();
  });

  return { keyword, results, isLoading, error, run };
};
