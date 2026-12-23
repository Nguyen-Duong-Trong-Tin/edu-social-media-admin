import type { IResponseSpecification } from "@/interfaces";
import type { IMeeting, IMeetingSessionPath, IMeetingStats } from "@/interfaces/meetings";

import axiosApi, { http } from ".";

export const findMeetingsApi = (params: object) =>
  http.get<IResponseSpecification<IMeeting[]>>("v1/admin/meetings", params);

export const findMeetingStatsApi = () => http.get<IMeetingStats>("v1/admin/meetings/stats");

export const findMeetingByIdApi = async (id: number) => {
  const response = await axiosApi.get(`v1/admin/meetings/${id}`);
  return response;
};

export const findMeetingAttendanceApi = async ({ meetingId, sessionId }: IMeetingSessionPath) => {
  const response = await axiosApi.get(`v1/admin/meetings/${meetingId}/sessions/${sessionId}/attendance`);
  return response;
};

// Resolves to the CSV file itself: the response interceptor already unwraps the body
export const exportMeetingAttendanceApi = async ({ meetingId, sessionId }: IMeetingSessionPath) => {
  const response = await axiosApi.get<Blob, Blob>(
    `v1/admin/meetings/${meetingId}/sessions/${sessionId}/attendance/export`, { responseType: "blob" });
  return response;
};

export const findMeetingMessagesApi = async ({ meetingId, sessionId }: IMeetingSessionPath) => {
  const response = await axiosApi.get(`v1/admin/meetings/${meetingId}/sessions/${sessionId}/messages`);
  return response;
};

export const endMeetingApi = async (id: number) => {
  const response = await axiosApi.post(`v1/admin/meetings/${id}/end`);
  return response;
};

export const deleteMeetingApi = async (id: number) => {
  const response = await axiosApi.delete(`v1/admin/meetings/${id}`);
  return response;
};
