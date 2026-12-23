import type { ActionContext } from "vuex";

import { findFriendshipStatsApi } from "@/apis/friendships";
import type { IRootState } from "@/interfaces";
import type { IFriendshipsState, IFriendshipStats } from "@/interfaces/friendships";

const state = (): IFriendshipsState => {
  return {
    stats: null,
  };
};

const getters = {};

const mutations = {
  setFriendshipStatsMutation(state: IFriendshipsState, data: IFriendshipStats) {
    state.stats = data;
  }
};

const actions = {
  async findFriendshipStatsAction(context: ActionContext<IFriendshipsState, IRootState>) {
    const { data } = await findFriendshipStatsApi();
    context.commit("setFriendshipStatsMutation", data);
  },
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
};
