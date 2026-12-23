import type { ActionContext } from "vuex";

import { meAuthApi } from "@/apis/auth";
import type { IRootState } from "@/interfaces";
import type { IAccountMe, IAccountsState } from "@/interfaces/accounts";

export default {
  namespaced: true,
  state: (): IAccountsState => ({ loggedInAccount: null }),
  mutations: {
    setLoggedInAccountMutation(state: IAccountsState, account: IAccountMe) {
      state.loggedInAccount = account;
    },
  },
  actions: {
    async findLoggedInAccountAction(context: ActionContext<IAccountsState, IRootState>) {
      const { data } = await meAuthApi();
      context.commit("setLoggedInAccountMutation", data);
    },
  },
};
