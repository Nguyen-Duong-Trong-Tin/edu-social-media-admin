import type { IResponseSpecification } from "@/interfaces";
import type { IAnnouncement, IAnnouncementSave } from "@/interfaces/announcements";

import { http } from ".";

export const findAnnouncementsApi = (params: object) =>
  http.get<IResponseSpecification<IAnnouncement[]>>("v1/admin/announcements", params);

export const createAnnouncementApi = (payload: IAnnouncementSave) =>
  http.post<IAnnouncement>("v1/admin/announcements", payload);

// Replaces everything, also what is missing
export const updateAnnouncementApi = (id: number, payload: IAnnouncementSave) =>
  http.put<IAnnouncement>(`v1/admin/announcements/${id}`, payload);

export const deleteAnnouncementApi = (id: number) => http.delete<null>(`v1/admin/announcements/${id}`);
