import { computed } from 'vue';
import { useStore } from 'vuex';

import type { IAccountMe } from '@/interfaces/accounts';
import { hasAnyPermission, hasPermission } from '@/utils/permission';

// The logged-in account. Pages are only shown once it has loaded.
export const useAccount = () => {
  const store = useStore();
  const account = computed<IAccountMe | null>(() => store.state.accounts.loggedInAccount);

  return {
    account,
    can: (code: string) => hasPermission(account.value, code),
    canAny: (codes: readonly string[] | undefined) => hasAnyPermission(account.value, codes),
    load: () => store.dispatch('accounts/findLoggedInAccountAction') as Promise<void>,
    set: (value: IAccountMe) => store.commit('accounts/setLoggedInAccountMutation', value),
  };
};
