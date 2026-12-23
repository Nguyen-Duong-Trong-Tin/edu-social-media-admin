import type { IResponseSpecification } from "@/interfaces";
import type {
  IMeeting, IMeetingAttendance, IMeetingDetail, IMeetingMessage, IMeetingSessionPath, IMeetingStats,
} from "@/interfaces/meetings";

import axiosApi, { http } from ".";

export const findMeetingsApi = (params: object) =>
  http.get<IResponseSpecification<IMeeting[]>>("v1/admin/meetings", params);

export const findMeetingStatsApi = () => http.get<IMeetingStats>("v1/admin/meetings/stats");

export const findMeetingByIdApi = (id: number) => http.get<IMeetingDetail>(`v1/admin/meetings/${id}`);

const sessionUrl = ({ meetingId, sessionId }: IMeetingSessionPath) =>
  `v1/admin/meetings/${meetingId}/sessions/${sessionId}`;

export const findMeetingAttendanceApi = (path: IMeetingSessionPath) =>
  http.get<IMeetingAttendance[]>(`${sessionUrl(path)}/attendance`);

// Resolves to the CSV file itself: the response interceptor already unwraps the body
export const exportMeetingAttendanceApi = (path: IMeetingSessionPath) =>
  axiosApi.get<Blob, Blob>(`${sessionUrl(path)}/attendance/export`, { responseType: "blob" });

export const findMeetingMessagesApi = (path: IMeetingSessionPath) =>
  http.get<IMeetingMessage[]>(`${sessionUrl(path)}/messages`);

export const endMeetingApi = (id: number) => http.post<null>(`v1/admin/meetings/${id}/end`);

export const deleteMeetingApi = (id: number) => http.delete<null>(`v1/admin/meetings/${id}`);
