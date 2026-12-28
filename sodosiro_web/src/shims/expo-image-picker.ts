export type ImagePickerAsset = {
  uri: string;
  width: number;
  height: number;
  assetId?: string | null;
  fileName?: string | null;
  fileSize?: number;
  mimeType?: string;
};

export type ImagePickerResult =
  | { canceled: true; assets: null }
  | { canceled: false; assets: ImagePickerAsset[] };

type Options = {
  mediaTypes?: string[];
  allowsMultipleSelection?: boolean;
  selectionLimit?: number;
  allowsEditing?: boolean;
  aspect?: [number, number];
  quality?: number;
};

const toAsset = async (file: File): Promise<ImagePickerAsset> => {
  const uri = URL.createObjectURL(file);
  const { width, height } = await loadImage(uri);
  return {
    uri,
    width,
    height,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  };
};

export const loadImage = async (uri: string) => {
  const image = new Image();
  image.src = uri;
  await image.decode();
  return image;
};

export const requestMediaLibraryPermissionsAsync = async () => ({
  status: "granted",
  granted: true,
});

/** 자르기 화면(allowsEditing)은 지원하지 않는다. 원형 프로필은 가운데 기준으로 표시된다. */
export const launchImageLibraryAsync = (options: Options = {}) =>
  new Promise<ImagePickerResult>((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = !!options.allowsMultipleSelection;
    input.oncancel = () => resolve({ canceled: true, assets: null });
    input.onchange = async () => {
      const files = [...(input.files ?? [])].slice(
        0,
        options.selectionLimit || undefined,
      );
      // 브라우저가 열 수 없는 형식(HEIC 등)은 제외한다.
      const results = await Promise.allSettled(files.map(toAsset));
      const assets = results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value] : [],
      );
      if (assets.length < files.length) {
        window.alert("이 브라우저에서 열 수 없는 사진은 제외했어요.");
      }
      resolve(
        assets.length
          ? { canceled: false, assets }
          : { canceled: true, assets: null },
      );
    };
    input.click();
  });
