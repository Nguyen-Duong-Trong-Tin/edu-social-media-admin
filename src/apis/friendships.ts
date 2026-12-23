import axiosApi from ".";

export const findFriendshipStatsApi = async () => {
  const response = await axiosApi.get("v1/admin/friendships/stats");
  return response;
};
