import { appendImage, appendJson } from "@/util/image/formData";
import { ImagePickerAsset } from "expo-image-picker";
import { axiosInstance } from "./instance";

export async function getMeApi() {
  const { data } = await axiosInstance.get<User>("/api/v1/me");
  return data;
}

export async function patchMeApi(user: {
  nickName: string;
  profileImage: string | ImagePickerAsset | null;
  introduction: string | null;
}) {
  const formData = new FormData();
  const image = user.profileImage;

  appendJson(formData, "request", {
    nickName: user.nickName,
    introduction: user.introduction ?? "",
    removeImage: !image,
  });

  if (image !== null && typeof image !== "string") {
    await appendImage(formData, "image", image, "profile.jpg");
  }

  const { data } = await axiosInstance.patch<User>("/api/v1/me", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
}
