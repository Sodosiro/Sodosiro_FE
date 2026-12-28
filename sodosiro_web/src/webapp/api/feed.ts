import { appendImage, appendJson } from "@/util/image/formData";
import { ImagePickerAsset } from "expo-image-picker";
import { axiosInstance } from "./instance";

type GetFeedsParams = {
  cursor?: number;
  size?: number;
};

export async function getFeedsApi(params?: GetFeedsParams) {
  return axiosInstance.get("/api/v1/diggings", { params });
}

export async function getMyFeedsApi(params?: GetFeedsParams) {
  return axiosInstance.get("/api/v1/diggings/me", { params });
}

export async function getFeedCandidatesApi(courseId: number) {
  return axiosInstance.get(`/api/v1/courses/${courseId}/digging-candidates`);
}

export async function postFeedApi(
  courseId: number,
  contentId: number,
  body: string,
  images: ImagePickerAsset[],
) {
  const formData = new FormData();

  appendJson(formData, "request", {
    courseId,
    contentId,
    body,
  });

  for (const [index, image] of images.entries()) {
    await appendImage(formData, "images", image, `review-${index}.jpg`);
  }

  const { data } = await axiosInstance.post("/api/v1/diggings", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
}

export async function patchFeedApi(
  diggingId: number,
  body: string,
  keepImageUrls: string[],
  images: ImagePickerAsset[],
) {
  const formData = new FormData();

  appendJson(formData, "request", {
    body,
    keepImageUrls,
  });

  for (const [index, image] of images.entries()) {
    await appendImage(formData, "images", image, `feed-${index}.jpg`);
  }

  const { data } = await axiosInstance.patch(
    `/api/v1/diggings/${diggingId}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return data;
}

export async function postLikeFeedApi(diggingId: number) {
  return axiosInstance.post(`/api/v1/diggings/${diggingId}/like`);
}

export async function getFeedApi(diggingId: number) {
  return axiosInstance.get(`/api/v1/diggings/${diggingId}`);
}

export async function deleteFeedApi(diggingId: number) {
  return axiosInstance.delete(`/api/v1/diggings/${diggingId}`);
}
