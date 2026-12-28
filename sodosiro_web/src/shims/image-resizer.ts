import { loadImage } from "./expo-image-picker";

export default {
  async createResizedImage(
    uri: string,
    maxWidth: number,
    maxHeight: number,
    _format: "JPEG",
    quality: number,
  ) {
    const image = await loadImage(uri);
    const scale = Math.min(
      1,
      maxWidth / image.naturalWidth,
      maxHeight / image.naturalHeight,
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext("2d")!;
    // JPEG에는 투명도가 없어 배경을 흰색으로 채운다.
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (result) =>
          result ? resolve(result) : reject(new Error("이미지 변환 실패")),
        "image/jpeg",
        quality / 100,
      ),
    );
    return {
      uri: URL.createObjectURL(blob),
      width: canvas.width,
      height: canvas.height,
    };
  },
};
