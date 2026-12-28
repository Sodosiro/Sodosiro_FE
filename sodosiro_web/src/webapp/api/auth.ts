import * as SecureStore from "expo-secure-store";
import { axiosInstance } from "./instance";

export async function loginWithKakaoApi(authorizationCode: string) {
  const { data } = await axiosInstance.post<LoginResponse>("/v1/auth/social", {
    provider: "kakao",
    authorizationCode,
  });

  return data;
}

export async function logoutApi() {
  const refreshToken = await SecureStore.getItemAsync("refreshToken");

  return axiosInstance.post("/v1/auth/app/logout", {
    refreshToken,
  });
}

export async function withdrawApi() {
  const refreshToken = await SecureStore.getItemAsync("refreshToken");
  return axiosInstance.post("/v1/auth/withdraw", { refreshToken });
}
