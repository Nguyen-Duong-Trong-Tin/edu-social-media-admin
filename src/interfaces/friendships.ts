export interface IFriendshipStatsDay {
  date: string;
  accepted: number;
}

export interface IFriendshipStats {
  totalFriendships: number;
  newFriendshipsLast7Days: number;
  pendingRequests: number;
  totalBlocks: number;
  daily: IFriendshipStatsDay[];
}

export interface IFriendshipsState {
  stats: IFriendshipStats | null;
}
