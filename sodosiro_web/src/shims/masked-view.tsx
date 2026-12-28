import type { ReactElement, ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

type MaskProps = { colors: string[]; locations: number[] };

/** 룰렛에서 쓰는 세로 그라데이션 마스크만 지원한다. */
export default function MaskedView({
  maskElement,
  style,
  children,
}: {
  maskElement: ReactElement<MaskProps>;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { colors, locations } = maskElement.props;
  const maskImage = `linear-gradient(${colors
    .map((color, index) => `${color} ${locations[index] * 100}%`)
    .join(", ")})`;

  return (
    <View
      style={[
        style,
        { overflow: "hidden", maskImage, WebkitMaskImage: maskImage } as object,
      ]}
    >
      {children}
    </View>
  );
}
