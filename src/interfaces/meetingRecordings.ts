import type { ISpecification } from ".";

export type MeetingRecordingStatus = 'STARTING' | 'RECORDING' | 'READY' | 'FAILED';

export interface IMeetingRecording {
  id: number;
  meetingId: number;
  meetingCode: string;
  meetingTitle: string;
  sessionId: number;
  status: MeetingRecordingStatus;
  startedById: number | null;
  startedByName: string | null;
  startedAt: string | null;
  endedAt: string | null;
  durationSeconds: number | null;
  sizeBytes: number | null;
  hasAudio: boolean;
  createdAt: string;
}

export interface IMeetingRecordingsFind extends ISpecification {
  meetingCode?: string;
  status?: MeetingRecordingStatus;
  // Days (YYYY-MM-DD) the recording was made, both included
  from?: string;
  to?: string;
}

export interface IPlaybackUrl {
  url: string;
  expiresAt: string;
}

export interface IMeetingRecordingsState {
  meetingRecordings: IMeetingRecording[];
  totalPages: number;
}
