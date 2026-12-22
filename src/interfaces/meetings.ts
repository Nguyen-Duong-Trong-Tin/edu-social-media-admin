import type { ISpecification } from ".";

export type MeetingAccessType = 'OPEN' | 'TRUSTED' | 'RESTRICTED';

export interface IMeeting {
  id: number;
  code: string;
  joinUrl: string;
  title: string;
  description: string | null;
  groupId: number | null;
  groupName: string | null;
  groupSlug: string | null;
  hostId: number;
  hostName: string;
  hostAvatar: string | null;
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
  accessType: MeetingAccessType;
  hostMustJoinFirst: boolean;
  muteOnEntry: boolean;
  allowScreenShare: boolean;
  allowChat: boolean;
  allowReactions: boolean;
  allowMicrophone: boolean;
  allowCamera: boolean;
  live: boolean;
  activeSessionId: number | null;
  liveStartedAt: string | null;
  sessionCount: number;
  lastSessionAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IMeetingsFind extends ISpecification {
  keyword?: string;
  groupId?: number;
  hostName?: string;
  live?: boolean;
  // Days (YYYY-MM-DD) the meeting was created, both included
  from?: string;
  to?: string;
}

export interface IMeetingSession {
  id: number;
  meetingId: number;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  startedById: number | null;
  startedByName: string | null;
  participantCount: number;
  recordingCount: number;
}

export interface IMeetingInvitee {
  userId: number;
  fullName: string;
  avatar: string | null;
  email: string;
  role: 'CO_HOST' | 'INVITEE';
}

export interface IMeetingDetail {
  meeting: IMeeting;
  sessions: IMeetingSession[];
  invitees: IMeetingInvitee[];
}

export interface IMeetingAttendance {
  userId: number;
  fullName: string;
  email: string;
  avatar: string | null;
  firstJoinedAt: string;
  // Null while the user is still in the call
  lastLeftAt: string | null;
  totalSeconds: number;
  joinCount: number;
}

export interface IMeetingMessage {
  id: number;
  sessionId: number;
  userId: number;
  fullName: string;
  avatar: string | null;
  content: string;
  deleted: boolean;
  createdAt: string;
}

export interface IMeetingSessionPath {
  meetingId: number;
  sessionId: number;
}

export interface IMeetingStatsDay {
  date: string;
  sessions: number;
  minutes: number;
}

export interface IMeetingStats {
  liveMeetings: number;
  liveParticipants: number;
  sessionsToday: number;
  minutesThisMonth: number;
  recordingsCount: number;
  recordingsBytes: number;
  daily: IMeetingStatsDay[];
}

export interface IMeetingsState {
  meetings: IMeeting[];
  totalPages: number;
  meetingDetail: IMeetingDetail | null;
  stats: IMeetingStats | null;
}
