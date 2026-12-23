import type { IResponseSpecification } from "@/interfaces";
import type { IMeetingRecording, IPlaybackUrl } from "@/interfaces/meetingRecordings";

import { http } from ".";

export const findMeetingRecordingsApi = (params: object) =>
  http.get<IResponseSpecification<IMeetingRecording[]>>("v1/admin/meeting-recordings", params);

// The link expires: ask for it when it is needed
export const findPlaybackUrlApi = (id: number, download = false) =>
  http.get<IPlaybackUrl>(`v1/admin/meeting-recordings/${id}/playback-url`, { download });

export const deleteMeetingRecordingApi = (id: number) => http.delete<null>(`v1/admin/meeting-recordings/${id}`);
