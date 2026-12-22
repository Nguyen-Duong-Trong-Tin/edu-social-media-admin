import type { ActionContext } from "vuex";

import {
  deleteMeetingRecordingApi, findMeetingRecordingPlaybackUrlApi, findMeetingRecordingsApi
} from "@/apis/meetingRecordings";
import type { IResponseSpecification, IRootState } from "@/interfaces";
import type {
  IMeetingRecording, IMeetingRecordingsFind, IMeetingRecordingsState, IPlaybackUrl
} from "@/interfaces/meetingRecordings";

const state = (): IMeetingRecordingsState => {
  return {
    meetingRecordings: [],
    totalPages: 0,
  };
};

const getters = {};

const mutations = {
  setMeetingRecordingsMutation(state: IMeetingRecordingsState, data: IResponseSpecification<IMeetingRecording[]>) {
    state.meetingRecordings = data.items;
    state.totalPages = data.totalPages;
  },
  clearMeetingRecordingsMutation(state: IMeetingRecordingsState) {
    state.meetingRecordings = [];
    state.totalPages = 0;
  }
};

type Context = ActionContext<IMeetingRecordingsState, IRootState>;

// A slow answer to an older search must not replace the newer one
let lastFind = 0;

const actions = {
  async findMeetingRecordingsAction(context: Context, params: IMeetingRecordingsFind) {
    const current = ++lastFind;
    const { data } = await findMeetingRecordingsApi(params);
    if (current === lastFind) {
      context.commit("setMeetingRecordingsMutation", data);
    }
  },
  async findPlaybackUrlAction(context: Context, { id, download = false }: { id: number, download?: boolean }):
    Promise<IPlaybackUrl> {
    const { data } = await findMeetingRecordingPlaybackUrlApi(id, download);
    return data;
  },
  async deleteMeetingRecordingAction(context: Context, id: number) {
    const response = await deleteMeetingRecordingApi(id);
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
