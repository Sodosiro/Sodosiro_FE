import lottie from "lottie-web/build/player/lottie_light";
import { useEffect, useRef } from "react";

export default function LottieView({
  source,
  autoPlay,
  style,
}: {
  source: object;
  autoPlay?: boolean;
  resizeMode?: string;
  style?: React.CSSProperties;
}) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const animation = lottie.loadAnimation({
      container: container.current!,
      renderer: "svg",
      loop: true,
      autoplay: autoPlay,
      // lottie-web이 원본 데이터를 직접 수정하므로 복사본을 넘긴다.
      animationData: structuredClone(source),
    });
    return () => animation.destroy();
  }, [source, autoPlay]);

  return <div ref={container} style={style} />;
}
