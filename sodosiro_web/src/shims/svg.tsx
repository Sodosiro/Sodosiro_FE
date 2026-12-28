 
// 앱의 .svg 아이콘은 이 컴포넌트를 <svg>로 사용한다. (vite.config.ts의 svgr template)
// 앱에서 쓰는 onPress와 배열·애니메이션 style을 DOM에 맞게 바꾼다.
import { unstable_createElement as createElement } from "react-native-web";

export default function Svg({
  onPress,
  forwardedRef: _forwardedRef,
  nativeID: _nativeID,
  style,
  ...props
}: any) {
  return createElement("svg", {
    ...props,
    ...(onPress && { onClick: onPress }),
    style: [{ flexShrink: 0 }, onPress && { cursor: "pointer" }, style],
  });
}
