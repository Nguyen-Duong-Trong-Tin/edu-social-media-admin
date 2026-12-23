export type AnnouncementLevel = 'INFO' | 'WARNING';
export type AnnouncementStatus = 'UPCOMING' | 'ACTIVE' | 'ENDED';

export interface IAnnouncementSave {
  title: string;
  content: string;
  level: AnnouncementLevel;
  // Times of Vietnam, without a zone
  startsAt: string;
  // Null: until somebody hides it
  endsAt: string | null;
  isActive: boolean;
}

export interface IAnnouncement extends IAnnouncementSave {
  id: number;
  status: AnnouncementStatus;
  createdAt: string;
}
