import { findAccountByIdApi, findAccountsApi } from '@/apis/accounts';
import { findGroupByIdApi, findGroupsApi, findGroupTopicByIdApi, findGroupTopicsApi } from '@/apis/groups';
import { findUserByIdApi, findUsersApi } from '@/apis/users';
import type { IRemoteOption } from '@/interfaces/ui';

const MAX_OPTIONS = 20;

// For RemoteSelect and RemoteFilter
export const searchUsers = async (keyword: string): Promise<IRemoteOption[]> => {
  const { data } = await findUsersApi({ keyword, size: MAX_OPTIONS });
  return data.items.map(({ id, fullName, email, avatar }) => ({ id, label: fullName, subtitle: email, avatar }));
};
export const findUserLabel = async (id: number) => (await findUserByIdApi(id)).data.fullName;

export const searchGroups = async (keyword: string): Promise<IRemoteOption[]> => {
  const { data } = await findGroupsApi({ keyword, size: MAX_OPTIONS });
  return data.items.map(({ id, name, groupTopicName, avatar }) => ({ id, label: name, subtitle: groupTopicName, avatar }));
};
export const findGroupLabel = async (id: number) => (await findGroupByIdApi(id)).data.name;

export const searchTopics = async (keyword: string): Promise<IRemoteOption[]> => {
  const { data } = await findGroupTopicsApi({ keyword, size: MAX_OPTIONS });
  return data.items.map(({ id, name }) => ({ id, label: name }));
};
export const findTopicLabel = async (id: number) => (await findGroupTopicByIdApi(id)).data.name;

export const searchAccounts = async (keyword: string): Promise<IRemoteOption[]> => {
  const { data } = await findAccountsApi({ keyword, size: MAX_OPTIONS });
  return data.items.map(({ id, fullName, userName, avatar }) => ({ id, label: fullName, subtitle: userName, avatar }));
};
export const findAccountLabel = async (id: number) => (await findAccountByIdApi(id)).data.fullName;
