import type { IResponseSpecification } from "@/interfaces";
import type { IAccount, IAccountCreate, IAccountUpdate } from "@/interfaces/accounts";

import { http } from ".";

export const findAccountsApi = (params?: object) =>
  http.get<IResponseSpecification<IAccount[]>>("v1/admin/accounts", params);

export const findAccountByIdApi = (id: number) => http.get<IAccount>(`v1/admin/accounts/${id}`);

export const createAccountApi = (payload: IAccountCreate) => http.post<IAccount>("v1/admin/accounts", payload);

export const updateAccountApi = (id: number, payload: IAccountUpdate) =>
  http.patch<IAccount>(`v1/admin/accounts/${id}`, payload);

export const deleteAccountApi = (id: number) => http.delete<null>(`v1/admin/accounts/${id}`);

export const lockAccountApi = (id: number) => http.post<IAccount>(`v1/admin/accounts/${id}/lock`);

export const unlockAccountApi = (id: number) => http.post<IAccount>(`v1/admin/accounts/${id}/unlock`);

export const resetAccountPasswordApi = (id: number) =>
  http.post<{ temporaryPassword: string }>(`v1/admin/accounts/${id}/reset-password`);
