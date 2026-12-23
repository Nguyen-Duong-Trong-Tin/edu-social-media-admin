import type { IAuthLogin, IAuthLoginResponse, IChangePassword } from "@/interfaces/auth";
import type { IAccountMe } from "@/interfaces/accounts";

import { http } from ".";

export const loginAuthApi = (payload: IAuthLogin) => http.post<IAuthLoginResponse>("v1/admin/auth/login", payload);

export const meAuthApi = () => http.post<IAccountMe>("v1/admin/auth/me");

export const logoutAuthApi = () => http.post<null>("v1/admin/auth/logout");

export const updateProfileApi = (payload: { fullName: string }) =>
  http.patch<IAccountMe>("v1/admin/auth/profile", payload);

export const changePasswordApi = (payload: IChangePassword) =>
  http.post<null>("v1/admin/auth/change-password", payload);
