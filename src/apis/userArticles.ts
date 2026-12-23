import type { IResponseSpecification } from "@/interfaces";
import type { IUserArticle, IUserArticleCreate, IUserArticleUpdate } from "@/interfaces/userArticles";

import axiosApi, { http } from ".";

export const findUserArticlesApi = (params: object) =>
  http.get<IResponseSpecification<IUserArticle[]>>("v1/admin/user-articles", params);

export const createUserArticleApi = async (payload: IUserArticleCreate) => {
  const response = await axiosApi.post("v1/admin/user-articles", payload);
  return response;
};

export const updateUserArticleApi = async (id: number, payload: IUserArticleUpdate) => {
  const response = await axiosApi.patch(`v1/admin/user-articles/${id}`, payload);
  return response;
};

export const deleteUserArticleApi = async (id: number) => {
  const response = await axiosApi.delete(`v1/admin/user-articles/${id}`);
  return response;
};
