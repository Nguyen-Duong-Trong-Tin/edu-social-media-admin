import type { IBulkResult } from '@/interfaces';

import { translateErrorCode } from './errorMessage';

export interface IBulkSummary {
  message: string;
  description?: string;
  isComplete: boolean;
}

// "Đã khoá 9/10", with every reason once
export const summarizeBulk = (verb: string, { succeeded, failed }: IBulkResult): IBulkSummary => {
  const total = succeeded + failed.length;
  const reasons = [...new Set(failed.map(({ error }) => translateErrorCode(error)))];
  return {
    message: `Đã ${verb} ${succeeded}/${total}`,
    description: reasons.length ? reasons.join(' ') : undefined,
    isComplete: !failed.length,
  };
};
