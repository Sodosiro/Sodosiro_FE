import CustomText from "@/components/common/CustomText";
import { getBadgeImage } from "@/util/badge/badge";
import { formatRegionName } from "@/util/region/region";
import { Image, View } from "react-native";

export default function BadgeItem({
  badge,
  withText,
}: {
  badge: BadgeType;
  withText?: boolean;
}) {
  const imageSource = getBadgeImage(badge);

  return (
    <View className={`px-2.5 items-center`}>
      <View className={`w-full items-center justify-center flex-1`}>
        <Image
          source={imageSource}
          style={{
            width: "100%",
            aspectRatio: 900 / 1110, // 배지 이미지의 원본 비율
          }}
        />
      </View>
      {withText && (
        <CustomText font="body2">{formatRegionName(badge?.name)}</CustomText>
      )}
    </View>
  );
}
