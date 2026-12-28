import { DownIcon } from "@/assets/svgs";
import { ComponentType, createElement, forwardRef } from "react";
import { Pressable } from "react-native";
import Animated from "react-native-reanimated";
import { Circle, G, Path } from "react-native-svg";

// react-native-svg는 웹에서 애니메이션 색상(fill, stroke)을 무시하므로
// DOM 요소를 직접 넘겨 reanimated가 속성을 갱신하게 한다.
const createAnimatedSvg = <P extends object>(Component: ComponentType<P>) =>
  Animated.createAnimatedComponent(
    forwardRef<unknown, P>((props, ref) =>
      createElement(Component, { ...(props as P), forwardedRef: ref }),
    ) as unknown as ComponentType<P>,
  );

export const AnimatedView = Animated.View;
export const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export const AnimatedDownIcon = Animated.createAnimatedComponent(DownIcon);
export const AnimatedPath = createAnimatedSvg(Path);
export const AnimatedG = createAnimatedSvg(G);
export const AnimatedCircle = createAnimatedSvg(Circle);
