import type { ActionContext } from "vuex";

import {
  createUserApi, deleteUserApi, findUserBlocksApi, findUserByIdApi, findUserFriendsApi, findUsersApi, updateUserApi
} from "@/apis/users";
import type { IResponseSpecification, IRootState } from "@/interfaces";
import type {
  IUser, IUserBlock, IUserCreate, IUserFriend, IUserRelationsFind, IUsersFind, IUsersState, IUserUpdate
} from "@/interfaces/users";

const state = (): IUsersState => {
  return {
    users: [],
    totalPages: 0,
    userDetail: null,
    userFriends: null,
    userBlocks: null,
  };
};

const getters = {};

const mutations = {
  setUsersMutation(state: IUsersState, data: IResponseSpecification<IUser[]>) {
    state.users = data.items;
    state.totalPages = data.totalPages;
  },
  setUserDetailMutation(state: IUsersState, data: IUser) {
    state.userDetail = data;
  },
  setUserFriendsMutation(state: IUsersState, data: IResponseSpecification<IUserFriend[]>) {
    state.userFriends = data;
  },
  setUserBlocksMutation(state: IUsersState, data: IResponseSpecification<IUserBlock[]>) {
    state.userBlocks = data;
  },
  clearUserDetailMutation(state: IUsersState) {
    state.userDetail = null;
    state.userFriends = null;
    state.userBlocks = null;
  }
};

// A slow answer about another user or page must not replace the newer one
const lastFind = { detail: 0, friends: 0, blocks: 0 };

const actions = {
  async findUsersAction(context: ActionContext<IUsersState, IRootState>, params: IUsersFind) {
    const { data } = await findUsersApi(params);
    context.commit("setUsersMutation", data);
  },
  async findUserByIdAction(context: ActionContext<IUsersState, IRootState>, id: number) {
    const current = ++lastFind.detail;
    const { data } = await findUserByIdApi(id);
    if (current === lastFind.detail) {
      context.commit("setUserDetailMutation", data);
    }
  },
  async findUserFriendsAction(context: ActionContext<IUsersState, IRootState>, params: IUserRelationsFind) {
    const current = ++lastFind.friends;
    const { data } = await findUserFriendsApi(params);
    if (current === lastFind.friends) {
      context.commit("setUserFriendsMutation", data);
    }
  },
  async findUserBlocksAction(context: ActionContext<IUsersState, IRootState>, params: IUserRelationsFind) {
    const current = ++lastFind.blocks;
    const { data } = await findUserBlocksApi(params);
    if (current === lastFind.blocks) {
      context.commit("setUserBlocksMutation", data);
    }
  },
  async createUserAction(context: ActionContext<IUsersState, IRootState>, payload: IUserCreate) {
    const response = await createUserApi(payload);
    return response;
  },
  async updateUserAction(context: ActionContext<IUsersState, IRootState>, data: IUserUpdate & { id: number }) {
    const { id, ...payload } = data;
    const response = await updateUserApi(id, payload);
    return response;
  },
  async deleteUserAction(context: ActionContext<IUsersState, IRootState>, id: number) {
    const response = await deleteUserApi(id);
    return response;
  },
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
};
