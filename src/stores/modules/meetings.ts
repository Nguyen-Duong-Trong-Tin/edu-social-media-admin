import type { ActionContext } from "vuex";

import {
  deleteMeetingApi, endMeetingApi, exportMeetingAttendanceApi, findMeetingAttendanceApi, findMeetingByIdApi,
  findMeetingMessagesApi, findMeetingsApi, findMeetingStatsApi
} from "@/apis/meetings";
import type { IResponseSpecification, IRootState } from "@/interfaces";
import type {
  IMeeting, IMeetingAttendance, IMeetingDetail, IMeetingMessage, IMeetingSessionPath, IMeetingsFind, IMeetingsState,
  IMeetingStats
} from "@/interfaces/meetings";

const state = (): IMeetingsState => {
  return {
    meetings: [],
    totalPages: 0,
    meetingDetail: null,
    stats: null,
  };
};

const getters = {};

const mutations = {
  setMeetingsMutation(state: IMeetingsState, data: IResponseSpecification<IMeeting[]>) {
    state.meetings = data.items;
    state.totalPages = data.totalPages;
  },
  setMeetingDetailMutation(state: IMeetingsState, data: IMeetingDetail | null) {
    state.meetingDetail = data;
  },
  setMeetingStatsMutation(state: IMeetingsState, data: IMeetingStats) {
    state.stats = data;
  }
};

type Context = ActionContext<IMeetingsState, IRootState>;

// A slow answer to an older search must not replace the newer one
let lastFind = 0;

const actions = {
  async findMeetingsAction(context: Context, params: IMeetingsFind) {
    const current = ++lastFind;
    const { data } = await findMeetingsApi(params);
    if (current === lastFind) {
      context.commit("setMeetingsMutation", data);
    }
  },
  async findMeetingStatsAction(context: Context) {
    const { data } = await findMeetingStatsApi();
    context.commit("setMeetingStatsMutation", data);
  },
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
