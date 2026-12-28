import { requireLogin } from "@/lib/requireLogin";
import { useAuthStore } from "@/stores/useAuthStore";
import axios from "axios";
import * as SecureStore from "expo-secure-store";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000,
});

axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// accessToken 만료 시 refreshToken으로 토큰 재발급 및 기존 api 재요청
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const errorCode = error.response?.data?.code;

    if (
      status === 401 &&
      errorCode === "JWT401-EXPIRED_ACCESS" &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = await SecureStore.getItemAsync("refreshToken");

        if (!refreshToken) {
          await useAuthStore.getState().logout();
          return Promise.reject(error);
        }

        const { data } = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/v1/auth/reissue`,
          { refreshToken },
        );

        const newAccessToken = data.newAccessToken;
        const newRefreshToken = data.refreshToken;

        await useAuthStore
          .getState()
          .updateToken(newAccessToken, newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (reissueError: any) {
        await useAuthStore.getState().logout();
        return Promise.reject(reissueError);
      }
    }

    // 로그인하지 않은 채 저장·작성 같은 동작을 하면 로그인 화면으로 보낸다.
    // 화면을 열 때의 조회(GET)는 WebApp의 PUBLIC_SCREENS로 미리 막는다.
    if (
      status === 401 &&
      originalRequest.method !== "get" &&
      !originalRequest.skipLogin &&
      !useAuthStore.getState().isAuthenticated
    ) {
      requireLogin();
    }

    return Promise.reject(error);
  },
);
