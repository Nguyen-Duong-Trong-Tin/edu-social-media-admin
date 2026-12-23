import type { IBulkResult, IResponseSpecification } from "@/interfaces";
import type {
  IUser, IUserBlock, IUserBulk, IUserCreate, IUserFriend, IUserGroup, IUserLock, IUserSummary, IUserUpdate,
} from "@/interfaces/users";

import axiosApi, { http } from ".";

export const findUsersApi = (params?: object) => http.get<IResponseSpecification<IUser[]>>("v1/admin/users", params);

export const findUserByIdApi = (id: number) => http.get<IUser>(`v1/admin/users/${id}`);

export const findUserSummaryApi = (id: number) => http.get<IUserSummary>(`v1/admin/users/${id}/summary`);

export const findUserGroupsApi = (id: number, params: object) =>
  http.get<IResponseSpecification<IUserGroup[]>>(`v1/admin/users/${id}/groups`, params);

export const findUserFriendsApi = (id: number, params: object) =>
  http.get<IResponseSpecification<IUserFriend[]>>(`v1/admin/users/${id}/friends`, params);

export const findUserBlocksApi = (id: number, params: object) =>
  http.get<IResponseSpecification<IUserBlock[]>>(`v1/admin/users/${id}/blocks`, params);

export const createUserApi = (payload: IUserCreate) => http.post<IUser>("v1/admin/users", payload);

export const updateUserApi = (id: number, payload: IUserUpdate) => http.patch<IUser>(`v1/admin/users/${id}`, payload);

export const deleteUserApi = (id: number) => http.delete<null>(`v1/admin/users/${id}`);

export const lockUserApi = (id: number, payload: IUserLock) => http.post<IUser>(`v1/admin/users/${id}/lock`, payload);

export const unlockUserApi = (id: number) => http.post<IUser>(`v1/admin/users/${id}/unlock`);

export const forceLogoutUserApi = (id: number) => http.post<null>(`v1/admin/users/${id}/force-logout`);

export const resetUserPasswordApi = (id: number) =>
  http.post<{ temporaryPassword: string }>(`v1/admin/users/${id}/reset-password`);

export const bulkUsersApi = (payload: IUserBulk) => http.post<IBulkResult>("v1/admin/users/bulk", payload);

// At most 10,000 rows, see isTruncated
export const exportUsersApi = async (params: object) => {
  let isTruncated = false;
  const blob = await axiosApi.get("v1/admin/users/export", {
    params,
    responseType: "blob",
    // The body is a file: what is in the headers has to be read here
    transformResponse: [(data, headers) => {
      isTruncated = headers["x-truncated"] === "true";
      return data;
    }],
  }) as unknown as Blob;
  return { blob, isTruncated };
};
