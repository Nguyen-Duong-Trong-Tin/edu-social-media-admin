export interface IUser {
  id: number;
  fullName: string;
  slug: string;
  email: string;
  avatar: string | null;
  coverPhoto: string | null;
  bio: string | null;
  isActive: boolean;
  friendCount: number;
  lockedReason: string | null;
  lockedAt: string | null;
  // Null: until an admin unlocks the user
  lockedUntil: string | null;
  // Only in the details of one user
  lockedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IUserBrief {
  id: number;
  fullName: string;
  slug: string;
  avatar: string | null;
}

export interface IUserFriend {
  user: IUserBrief;
  friendsSince: string;
}

export interface IUserBlock {
  user: IUserBrief;
  blockedAt: string;
}

export type GroupRole = 'OWNER' | 'TEACHER' | 'MEMBER';
export type GroupMemberStatus = 'PENDING' | 'APPROVED';

export interface IUserGroup {
  groupId: number;
  name: string;
  slug: string;
  avatar: string | null;
  isActive: boolean;
  role: GroupRole;
  status: GroupMemberStatus;
  joinedAt: string;
}

export interface IUserSummary {
  friendCount: number;
  groupCount: number;
  articleCount: number;
  submissionCount: number;
  hostedMeetingCount: number;
  openReportCount: number;
}

export interface IUserCreate {
  fullName: string;
  email: string;
  password: string;
  bio?: string;
}

export interface IUserUpdate {
  fullName?: string;
  bio?: string;
}

export interface IUserLock {
  reason: string;
  // Null: until an admin unlocks the user
  days: number | null;
}

export interface IUserBulk extends Partial<IUserLock> {
  ids: number[];
  action: 'LOCK' | 'UNLOCK' | 'DELETE';
}
