import type { ActionContext } from "vuex";

import { findUsersApi } from "@/apis/users";
import type { IRootState } from "@/interfaces";
import type { IUser } from "@/interfaces/users";

interface IUsersState {
  users: IUser[];
}

// Only for the old forms that choose a user from a list, until they are replaced
export default {
  namespaced: true,
  state: (): IUsersState => ({ users: [] }),
  mutations: {
    setUsersMutation(state: IUsersState, users: IUser[]) {
      state.users = users;
    },
  },
  actions: {
    async findUsersAction(context: ActionContext<IUsersState, IRootState>, params: object) {
      const { data } = await findUsersApi(params);
      context.commit("setUsersMutation", data.items);
    },
  },
};
