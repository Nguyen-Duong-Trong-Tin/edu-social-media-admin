import axios, { type InternalAxiosRequestConfig } from "axios";

import configs from "@/configs";
import type { IResponse } from "@/interfaces";
import type { IAuthRefreshTokenResponse } from "@/interfaces/auth";
import { getAccessToken, getRefreshToken, goToLogin, saveAccessToken } from "@/utils/session";

type RetriedConfig = InternalAxiosRequestConfig & { isRetry?: boolean };

// A 401 of these means wrong credentials, not an expired token
const PUBLIC_URLS = ["admin/auth/login", "admin/auth/refresh-token"];

const axiosApi = axios.create({
  baseURL: configs.API_BASE_URL,
});

axiosApi.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers["Authorization"] = "Bearer " + token;
  }
  return config;
});

// Shared by all requests that find the token expired at the same time
let refreshing: Promise<string> | null = null;

const refreshAccessToken = () => {
  refreshing ??= axios
    .post<IResponse<IAuthRefreshTokenResponse>>(`${configs.API_BASE_URL}/v1/admin/auth/refresh-token`, {
      accessToken: getAccessToken(),
      refreshToken: getRefreshToken(),
    })
    .then(({ data }) => {
      saveAccessToken(data.data.accessToken);
      return data.data.accessToken;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

axiosApi.interceptors.response.use(
  (response) => response.data,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) {
      return Promise.reject(error);
    }
    const config: RetriedConfig = error.config;
    if (PUBLIC_URLS.some((url) => config.url?.includes(url))) {
      return Promise.reject(error);
    }
    if (config.isRetry || !getRefreshToken()) {
      goToLogin();
      return Promise.reject(error);
    }

    // Another tab, or an earlier request, may already have a new token
    const sentToken = String(config.headers["Authorization"] ?? "").replace("Bearer ", "");
    if (sentToken === getAccessToken()) {
      try {
        await refreshAccessToken();
      } catch (refreshError) {
        // Without an answer the session may still be good: only this request fails
        if (axios.isAxiosError(refreshError) && refreshError.response && refreshError.response.status < 500) {
          goToLogin();
          return Promise.reject(error);
        }
        return Promise.reject(refreshError);
      }
    }
    config.isRetry = true;
    return axiosApi(config);
  }
);

export default axiosApi;

// The interceptor returns the body, which axios' own types do not know
export const http = {
  get: <T>(url: string, params?: object) => axiosApi.get(url, { params }) as unknown as Promise<IResponse<T>>,
  post: <T>(url: string, body?: object) => axiosApi.post(url, body) as unknown as Promise<IResponse<T>>,
  put: <T>(url: string, body?: object) => axiosApi.put(url, body) as unknown as Promise<IResponse<T>>,
  patch: <T>(url: string, body?: object) => axiosApi.patch(url, body) as unknown as Promise<IResponse<T>>,
  delete: <T>(url: string) => axiosApi.delete(url) as unknown as Promise<IResponse<T>>,
};
