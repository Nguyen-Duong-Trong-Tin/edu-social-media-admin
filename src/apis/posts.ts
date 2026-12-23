import type { IBulkResult, IResponse, IResponseSpecification } from "@/interfaces";
import type { IGroupArticle, IPost, IUserArticle, PostBulkAction, PostKind } from "@/interfaces/posts";

import { http } from ".";

const URLS: Record<PostKind, string> = {
  personal: "v1/admin/user-articles",
  group: "v1/admin/group-articles",
};

const fromUserArticle = ({ content, status, userId, userFullName, ...article }: IUserArticle): IPost => ({
  ...article, title: null, text: content, authorId: userId, authorName: userFullName, visibility: status,
  groupId: null, groupName: null,
});

const fromGroupArticle = ({ name, description, authorFullName, ...article }: IGroupArticle): IPost => ({
  ...article, title: name, text: description, authorName: authorFullName, visibility: null,
});

export interface IPostsFind {
  keyword?: string;
  authorId?: string | number;
  groupId?: number;
  isActive?: string;
  // Only for personal posts
  visibility?: string;
}

const findPage = async <T>(url: string, params: object, toPost: (article: T) => IPost):
  Promise<IResponse<IResponseSpecification<IPost[]>>> => {
  const response = await http.get<IResponseSpecification<T[]>>(url, params);
  return { ...response, data: { ...response.data, items: response.data.items.map(toPost) } };
};

// The two endpoints name the same things differently
export const findPostsApi = (kind: PostKind, { keyword, authorId, groupId, visibility, ...params }: IPostsFind) =>
  (kind === "personal"
    ? findPage(URLS.personal, { ...params, content: keyword, userId: authorId, status: visibility }, fromUserArticle)
    : findPage(URLS.group, { ...params, name: keyword, authorId, groupId }, fromGroupArticle));

export const showPostApi = (kind: PostKind, id: number, isActive: boolean) =>
  http.patch<unknown>(`${URLS[kind]}/${id}`, { isActive });

export const deletePostApi = (kind: PostKind, id: number) => http.delete<null>(`${URLS[kind]}/${id}`);

export const bulkPostsApi = (kind: PostKind, ids: number[], action: PostBulkAction) =>
  http.post<IBulkResult>(`${URLS[kind]}/bulk`, { ids, action });
