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
