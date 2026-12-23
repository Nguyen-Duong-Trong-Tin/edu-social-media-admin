import type { ActionContext } from "vuex";

import { countOpenReportsApi } from "@/apis/reports";
import type { IRootState } from "@/interfaces";

interface IReportsState {
  openCount: number;
}

// How many things wait for a decision, shown in the menu
export default {
  namespaced: true,
  state: (): IReportsState => ({ openCount: 0 }),
  mutations: {
    setOpenCountMutation(state: IReportsState, count: number) {
      state.openCount = count;
    },
  },
  actions: {
    async countOpenAction(context: ActionContext<IReportsState, IRootState>) {
      const { data } = await countOpenReportsApi();
      context.commit("setOpenCountMutation", data.count);
    },
  },
};
