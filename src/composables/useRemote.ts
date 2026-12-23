import { isAxiosError } from 'axios';
import { ref, type Ref } from 'vue';

import type { IResponse } from '@/interfaces';
import { getErrorMessage } from '@/utils/errorMessage';

// Something loaded from the server. What was loaded stays while it loads again; a late, older answer is dropped
export const useRemote = <T>(fetcher: () => Promise<IResponse<T>>) => {
  const data = ref(null) as Ref<T | null>;
  const isLoading = ref(false);
  const error = ref('');
  const isMissing = ref(false);
  let latest = 0;

  const load = async () => {
    const id = ++latest;
    isLoading.value = true;
    try {
      const response = await fetcher();
      if (id !== latest) return;
      data.value = response.data;
      error.value = '';
      isMissing.value = false;
    } catch (cause) {
      if (id !== latest) return;
      error.value = getErrorMessage(cause);
      isMissing.value = isAxiosError(cause) && cause.response?.status === 404;
    } finally {
      if (id === latest) isLoading.value = false;
    }
  };

  // Something else will be loaded: the old does not stay
  const clear = () => {
    latest++;
    data.value = null;
    error.value = '';
    isMissing.value = false;
  };

  return { data, isLoading, error, isMissing, load, clear };
};
