import type { SvgProps } from "react-native-svg";

declare module "react-native" {
  interface ViewProps {
    className?: string;
  }
  interface TextProps {
    className?: string;
  }
  interface TextInputProps {
    className?: string;
  }
  interface ImagePropsBase {
    className?: string;
  }
  interface PressableProps {
    className?: string;
  }
  interface ScrollViewProps {
    contentContainerClassName?: string;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 원래 선언과 타입 인자가 같아야 합쳐진다.
  interface FlatListProps<ItemT> {
    columnWrapperClassName?: string;
  }
}

declare module "react-native-svg" {
  interface SvgProps {
    className?: string;
  }
}

export type { SvgProps };
