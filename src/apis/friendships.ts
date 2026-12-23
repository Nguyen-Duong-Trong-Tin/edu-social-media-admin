import type { IFriendshipStats } from "@/interfaces/friendships";

import { http } from ".";

export const findFriendshipStatsApi = () => http.get<IFriendshipStats>("v1/admin/friendships/stats");
