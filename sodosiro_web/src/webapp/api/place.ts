import { axiosInstance } from "./instance";

type GetPlacesParams = {
  cursor?: string;
  size?: number;
  category?: number[];
  regionType?: "ALL" | "GANGWON_SMALL_TOWN" | "SMALL_TOWN";
  keyword?: string;
  sigunguCode?: string;
  sort?: "ALL" | "DEFAULT" | "POPULAR";
};

type GetLikePlacesParams = {
  category?: number[];
  sigunguCode?: string;
  cursor?: number;
  size?: number;
  sort?: SortType;
};

type GetAlternativeSpotsParams = {
  contentId: number | string;
};

export async function getPlacesApi(params?: GetPlacesParams) {
  return axiosInstance.get("/api/v1/travel/spots", { params });
}

export async function getPlaceDetailApi(contentId: number) {
  return axiosInstance.get(`/api/v1/travel/spots/${contentId}`);
}

export async function postAiRecommendationApi(contentId: number) {
  return axiosInstance.post(
    `/api/v1/travel/spots/${contentId}/ai-recommendation`,
    undefined,
    // 화면을 열면 자동으로 보내는 요청이라 실패해도 로그인으로 보내지 않는다.
    { skipLogin: true },
  );
}

export async function postLikePlacesApi(contentIds: number[]) {
  return axiosInstance.post(`/api/v1/spots/likes/toggle`, { contentIds });
}

export async function getLikePlacesApi(params?: GetLikePlacesParams) {
  return axiosInstance.get(`/api/v1/spots/likes`, { params });
}

export async function getAlternativeSpotsApi(
  params: GetAlternativeSpotsParams,
) {
  return await axiosInstance.get("/api/v1/travel/spots/alternatives", {
    params,
  });
}
