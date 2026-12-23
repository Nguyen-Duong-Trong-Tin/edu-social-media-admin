import type { GroupMemberStatus, GroupRole } from "./users";

export interface IGroup {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  // The sentence that invites people to join
  invitation: string | null;
  avatar: string | null;
  coverPhoto: string | null;
  isActive: boolean;
  groupTopicId: number;
  groupTopicName: string;
  createdAt: string;
}

export interface IGroupSave {
  name?: string;
  description?: string;
  invitation?: string;
  groupTopicId?: number;
  isActive?: boolean;
}

export interface IGroupSummary {
  memberCount: number;
  pendingMemberCount: number;
  articleCount: number;
  taskCount: number;
  meetingCount: number;
}

export interface IGroupMember {
  userId: number;
  userFullName: string;
  userEmail: string;
  userAvatar: string | null;
  role: GroupRole;
  status: GroupMemberStatus;
  joinedAt: string | null;
}

export interface IGroupTopic {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
}

export interface IGroupTopicSave {
  name: string;
  description: string;
}

export interface IGroupTask {
  id: number;
  name: string;
  description: string | null;
  images: string | null;
  videos: string | null;
  // Local time, without a zone
  deadline: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface IGroupTaskSave {
  name?: string;
  description?: string;
  deadline?: string;
  isActive?: boolean;
  groupId?: number;
}

export interface ITaskSubmission {
  id: number;
  name: string;
  userId: number;
  userFullName: string;
  // GRADED does not say whether it was late
  status: 'SUBMITTED' | 'LATE' | 'GRADED';
  score: number | null;
  createdAt: string;
}
