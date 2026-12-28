 
// vite.config.ts에서 "react-native" import를 이 파일로 연결한다.
// react-native-web에 className(Tailwind) 지원과 웹앱 화면 폭 제한을 더한다.
import { forwardRef, useEffect, type ComponentType } from "react";
import * as RNW from "react-native-web";
import { getAppWidth } from "../webapp/constants/Layout";
import { BackHandler } from "./backHandler";

export * from "react-native-web";
export { BackHandler };

const mergeStyle = (className: string | undefined, style: any) => {
  if (!className) return style;
  const css = { $$css: true, [className]: className };
  return typeof style === "function"
    ? (state: any) => [css, style(state)]
    : [css, style];
};

const withClassName = (
  Component: ComponentType<any>,
  extra: Record<string, string> = {},
) => {
  const Wrapped = forwardRef<any, any>(({ className, style, ...props }, ref) => {
    for (const [classProp, styleProp] of Object.entries(extra)) {
      if (props[classProp]) {
        props[styleProp] = mergeStyle(props[classProp], props[styleProp]);
      }
      delete props[classProp];
    }
    return (
      <Component ref={ref} style={mergeStyle(className, style)} {...props} />
    );
  });
  Wrapped.displayName = Component.displayName ?? Component.name;
  return Wrapped as any;
};

const scrollable = { contentContainerClassName: "contentContainerStyle" };

export const View = withClassName(RNW.View);
export const Text = withClassName(RNW.Text);

// 앱과 같이 onLoad 이벤트로 이미지 원본 크기를 전달한다.
const ImageWithSize = forwardRef<any, any>(({ onLoad, ...props }, ref) => (
  <RNW.Image
    ref={ref}
    {...props}
    onLoad={
      onLoad &&
      // 이벤트의 target은 이미 비어 있을 수 있어 주소로 크기를 구한다.
      (() =>
        RNW.Image.getSize(
          props.source?.uri ?? props.source,
          (width: number, height: number) =>
            onLoad({ nativeEvent: { source: { width, height } } }),
        ))
    }
  />
));
ImageWithSize.displayName = "Image";

export const Image = Object.assign(withClassName(ImageWithSize), {
  getSize: RNW.Image.getSize,
  prefetch: RNW.Image.prefetch,
});
export const Pressable = withClassName(RNW.Pressable);
// 앱처럼 색을 지정하지 않은 안내 문구는 회색으로 보여준다.
export const TextInput = withClassName(
  forwardRef<any, any>((props, ref) => (
    <RNW.TextInput ref={ref} placeholderTextColor="#999999" {...props} />
  )) as any,
);
export const ScrollView = withClassName(RNW.ScrollView, scrollable);
export const FlatList = Object.assign(
  withClassName(RNW.FlatList, {
    ...scrollable,
    columnWrapperClassName: "columnWrapperStyle",
  }),
  {
    // react-native-gesture-handler가 `ref instanceof FlatList`로 확인한다.
    [Symbol.hasInstance]: (value: unknown) => value instanceof RNW.FlatList,
  },
);
export const Animated = {
  ...RNW.Animated,
  View: RNW.Animated.createAnimatedComponent(View),
  Text: RNW.Animated.createAnimatedComponent(Text),
  Image: RNW.Animated.createAnimatedComponent(Image),
};

export const Modal = ({ statusBarTranslucent: _, ...props }: any) => {
  const { visible = true, onRequestClose } = props;

  useEffect(() => {
    if (!visible || !onRequestClose) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onRequestClose();
        return true;
      },
    );
    return () => subscription.remove();
  }, [visible, onRequestClose]);

  return <RNW.Modal {...props} />;
};

const fitWidth = (size: any) => ({ ...size, width: getAppWidth() });

export const Dimensions = {
  get: (dimension: string) => fitWidth(RNW.Dimensions.get(dimension)),
  set: (dimensions: any) => RNW.Dimensions.set(dimensions),
  addEventListener: (type: string, handler: any) =>
    RNW.Dimensions.addEventListener(type, handler),
};

export const useWindowDimensions = () => fitWidth(RNW.useWindowDimensions());

export const Linking = {
  // kakaomap:// 같은 앱 전용 주소는 브라우저에서 열 수 없으므로 웹 주소만 지원한다.
  canOpenURL: async (url: string) => /^https?:/.test(url),
  openURL: async (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  },
  openSettings: async () => {
    window.alert(
      "위치 권한이 꺼져 있어요.\n브라우저의 사이트 설정에서 위치를 허용해주세요.",
    );
  },
};
