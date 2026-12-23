export interface IOverviewTotal {
  total: number;
  new: number;
  // In percent; null when there was nothing in the period before
  change: number | null;
}

export type OverviewMetric = 'users' | 'articles' | 'meetings';

export interface IOverviewDay {
  date: string;
  users: number | null;
  articles: number | null;
  meetings: number | null;
}

// Whatever the account may not see is null
export interface IOverview {
  totals: Record<'users' | 'groups' | 'articles' | 'meetings', IOverviewTotal | null>;
  todo: {
    openReports: number | null;
    pendingMembers: number | null;
    expiringLocks: number | null;
  };
  daily: IOverviewDay[] | null;
}
