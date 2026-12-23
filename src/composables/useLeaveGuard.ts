import { watch } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router';
import { useEventListener } from '@vueuse/core';

import { useConfirmation } from './useConfirmation';

// Asks before a change of the address throws away what was not saved. Needs a ConfirmDialog, see useConfirmation
export const useLeaveGuard = (isDirty: () => boolean) => {
  const { isOpen, confirmation, ask } = useConfirmation();

  const mayLeave = () => {
    if (!isDirty()) return true;
    return new Promise<boolean>((resolve) => {
      ask({
        title: 'Bỏ các thay đổi chưa lưu?',
        description: 'Nếu rời đi bây giờ, những gì bạn vừa đổi sẽ mất.',
        confirmText: 'Bỏ thay đổi',
        dangerous: true,
        action: async () => resolve(true),
      });
      const stop = watch(isOpen, (open) => {
        if (open) return;
        stop();
        resolve(false);
      });
    });
  };
  onBeforeRouteLeave(mayLeave);
  onBeforeRouteUpdate(mayLeave);

  // Closing or reloading the tab: only the browser itself may ask
  useEventListener(window, 'beforeunload', (event) => {
    if (isDirty()) event.preventDefault();
  });

  return { isOpen, confirmation };
};
