import { ref } from 'vue';
import { toast } from 'vue-sonner';

import { getErrorMessage } from '@/utils/errorMessage';

// For buttons that act at once, without a dialog: one at a time, and a toast says how it went
export const useBusyAction = () => {
  const isBusy = ref(false);

  const run = async (action: () => Promise<unknown>, message?: string) => {
    if (isBusy.value) return;
    isBusy.value = true;
    try {
      await action();
      if (message) toast.success(message);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      isBusy.value = false;
    }
  };

  return { isBusy, run };
};
