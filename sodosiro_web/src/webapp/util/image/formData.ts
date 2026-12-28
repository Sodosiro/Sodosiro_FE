import type { ImagePickerAsset } from "expo-image-picker";

/** 서버의 JSON 파트. 브라우저에서는 Blob으로 만들어야 Content-Type이 붙는다. */
export const appendJson = (formData: FormData, name: string, value: object) =>
  formData.append(
    name,
    new Blob([JSON.stringify(value)], { type: "application/json" }),
  );

export const appendImage = async (
  formData: FormData,
  name: string,
  image: ImagePickerAsset,
  defaultFileName: string,
) => {
  const response = await fetch(image.uri);
  formData.append(name, await response.blob(), image.fileName ?? defaultFileName);
};
