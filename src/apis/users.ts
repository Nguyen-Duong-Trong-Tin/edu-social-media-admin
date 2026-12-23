import axiosApi from ".";
import type { IUserCreate, IUserRelationsFind, IUsersFind, IUserUpdate } from "@/interfaces/users";

export const findUsersApi = async (params: IUsersFind) => {
  const response = await axiosApi.get("v1/admin/users", { params });
  return response;
};

export const findUserByIdApi = async (id: number) => {
  const response = await axiosApi.get(`v1/admin/users/${id}`);
  return response;
};

export const findUserFriendsApi = async ({ userId, ...params }: IUserRelationsFind) => {
  const response = await axiosApi.get(`v1/admin/users/${userId}/friends`, { params });
  return response;
};

export const findUserBlocksApi = async ({ userId, ...params }: IUserRelationsFind) => {
  const response = await axiosApi.get(`v1/admin/users/${userId}/blocks`, { params });
  return response;
};

export const createUserApi = async (payload: IUserCreate) => {
  const response = await axiosApi.post("v1/admin/users", payload);
  return response;
};

export const updateUserApi = async (id: number, payload: IUserUpdate) => {
  const response = await axiosApi.patch(`v1/admin/users/${id}`, payload);
  return response;
};

export const deleteUserApi = async (id: number) => {
  const response = await axiosApi.delete(`v1/admin/users/${id}`);
  return response;
};
