import { isAxiosError } from 'axios';

import type { IResponse } from '@/interfaces';

const MESSAGES: Record<string, string> = {
  MEETING_NOT_LIVE: 'This meeting is no longer live.',
  RECORDING_NOT_READY: 'This recording is not ready yet.',
  STORAGE_UNAVAILABLE: 'The recording storage is unavailable. Please try again later.',
};

export const getMeetingErrorMessage = (error: unknown, fallback: string): string => {
  if (!isAxiosError<IResponse<unknown>>(error)) return fallback;
  if (error.response?.status === 403) return 'You do not have permission to do this.';
  const data = error.response?.data;
  return MESSAGES[data?.errors?.[0] ?? ''] ?? data?.message ?? fallback;
};
