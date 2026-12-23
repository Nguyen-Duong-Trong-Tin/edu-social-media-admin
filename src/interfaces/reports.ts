import type { IUserBrief } from './users';

export type ReportTarget = 'USER' | 'USER_ARTICLE' | 'GROUP' | 'GROUP_ARTICLE';
export type ReportReason = 'SPAM' | 'HARASSMENT' | 'VIOLENCE' | 'SEXUAL_CONTENT' | 'FAKE_ACCOUNT' | 'OTHER';
export type ReportStatus = 'OPEN' | 'RESOLVED' | 'DISMISSED';
export type ReportAction = 'DISMISS' | 'HIDE_CONTENT' | 'DELETE_CONTENT' | 'LOCK_USER';

// Everything reported about one target
export interface IReportQueueItem {
  targetType: ReportTarget;
  targetId: number;
  targetLabel: string | null;
  owner: IUserBrief | null;
  reportCount: number;
  topReason: ReportReason;
  firstReportedAt: string;
  lastReportedAt: string;
  status: ReportStatus;
  targetExists: boolean;
}

export interface IReport {
  id: number;
  reporter: IUserBrief;
  reason: ReportReason;
  note: string | null;
  status: ReportStatus;
  // The rest is null while it is open
  resolution: ReportAction | null;
  handledByName: string | null;
  handledAt: string | null;
  createdAt: string;
}

export interface IReportDetail {
  targetType: ReportTarget;
  targetId: number;
  targetLabel: string | null;
  // Null for a group without an owner, and for a group article written by an admin
  owner: IUserBrief | null;
  targetExists: boolean;
  // False when the content is hidden, or the user is locked
  isActive: boolean | null;
  isOwnerActive: boolean | null;
  // The article, the description of the group or the bio of the user
  content: string | null;
  images: string | null;
  videos: string | null;
  // Only for a group article
  groupId: number | null;
  groupName: string | null;
  targetCreatedAt: string | null;
  openCount: number;
  // About the owner or anything else the owner wrote, handled or not
  ownerOtherReportCount: number | null;
  // Open ones first, then the newest, at most 100
  reports: IReport[];
}

export interface IReportHandle {
  action: ReportAction;
  // For LOCK_USER. Null: until an admin unlocks the user
  lockDays?: number | null;
  // For LOCK_USER the user is shown it at login
  note?: string;
}
