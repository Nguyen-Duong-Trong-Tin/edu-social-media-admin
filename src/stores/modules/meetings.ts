import type { ActionContext } from "vuex";

import {
  deleteMeetingApi, endMeetingApi, exportMeetingAttendanceApi, findMeetingAttendanceApi, findMeetingByIdApi,
  findMeetingMessagesApi
} from "@/apis/meetings";
import type { IRootState } from "@/interfaces";
import type {
  IMeetingAttendance, IMeetingDetail, IMeetingMessage, IMeetingSessionPath, IMeetingsState
} from "@/interfaces/meetings";

const state = (): IMeetingsState => {
  return {
    meetingDetail: null,
  };
};

const getters = {};

const mutations = {
  setMeetingDetailMutation(state: IMeetingsState, data: IMeetingDetail | null) {
    state.meetingDetail = data;
  }
};

type Context = ActionContext<IMeetingsState, IRootState>;

const actions = {
  async findMeetingByIdAction(context: Context, id: number) {
    const { data } = await findMeetingByIdApi(id);
    context.commit("setMeetingDetailMutation", data);
  },
  async findMeetingAttendanceAction(context: Context, path: IMeetingSessionPath): Promise<IMeetingAttendance[]> {
    const { data } = await findMeetingAttendanceApi(path);
    return data;
  },
  async exportMeetingAttendanceAction(context: Context, path: IMeetingSessionPath): Promise<Blob> {
    const response = await exportMeetingAttendanceApi(path);
    return response;
  },
  async findMeetingMessagesAction(context: Context, path: IMeetingSessionPath): Promise<IMeetingMessage[]> {
    const { data } = await findMeetingMessagesApi(path);
    return data;
  },
  async endMeetingAction(context: Context, id: number) {
    const response = await endMeetingApi(id);
    return response;
  },
  async deleteMeetingAction(context: Context, id: number) {
    const response = await deleteMeetingApi(id);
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
