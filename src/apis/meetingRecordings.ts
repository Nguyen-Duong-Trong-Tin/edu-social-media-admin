import axiosApi from ".";
import type { IMeetingRecordingsFind } from "@/interfaces/meetingRecordings";

export const findMeetingRecordingsApi = async (params: IMeetingRecordingsFind) => {
  const response = await axiosApi.get("v1/admin/meeting-recordings", { params });
  return response;
};

export const findMeetingRecordingPlaybackUrlApi = async (id: number, download: boolean) => {
  const response = await axiosApi.get(`v1/admin/meeting-recordings/${id}/playback-url`, { params: { download } });
  return response;
};

export const deleteMeetingRecordingApi = async (id: number) => {
  const response = await axiosApi.delete(`v1/admin/meeting-recordings/${id}`);
  return response;
};
