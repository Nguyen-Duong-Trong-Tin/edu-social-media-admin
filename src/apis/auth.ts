import type { IAuthLogin, IAuthLoginResponse, IAuthRefreshTokenResponse, IRefreshToken } from "@/interfaces/auth";
import type { IAccountMe } from "@/interfaces/accounts";

import axiosApi from ".";
import type { IResponse } from "@/interfaces";

export const loginAuthApi = async (payload: IAuthLogin) => {
  const response = await axiosApi.post("v1/admin/auth/login", payload);
  return response as unknown as IResponse<IAuthLoginResponse>;
};

export const refreshTokenAuthApi = async (payload: IRefreshToken) => {
  const response = await axiosApi.post("v1/admin/auth/refresh-token", payload);
  return response as unknown as IResponse<IAuthRefreshTokenResponse>;
}

export const meAuthApi = async () => {
  const response = await axiosApi.post("v1/admin/auth/me");
  return response as unknown as IResponse<IAccountMe>;
}

export const verifyTokenAuthApi = async () => {
  const response = await axiosApi.post("/v1/admin/auth/verify-token");
  return response;
}

export const logoutAuthApi = async () => {
  const response = await axiosApi.post("v1/admin/auth/logout");
  return response;
}
