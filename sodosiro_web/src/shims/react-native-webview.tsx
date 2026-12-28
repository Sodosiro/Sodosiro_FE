import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from "react";
import { WEB_VIEW_NAME } from "../util/webView";

export type WebViewMessageEvent = { nativeEvent: { data: string } };
// 제네릭은 앱 코드의 WebView<unknown> 표기와 맞추기 위한 것이다.
 
export type WebView<T = unknown> = { postMessage: (message: string) => void };

type Props = {
  source: { uri: string };
  style?: CSSProperties;
  onMessage?: (event: WebViewMessageEvent) => void;
  onLoadStart?: () => void;
  onLoadEnd?: () => void;
  applicationNameForUserAgent?: string;
};

/** 앱이 웹뷰로 띄우는 지도 페이지를 같은 도메인의 iframe으로 띄운다. */
export const WebView = forwardRef<WebView, Props>(function WebView(
  { source, style, onMessage, onLoadStart, onLoadEnd },
  ref,
) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const callbacks = useRef({ onMessage, onLoadStart });

  useEffect(() => {
    callbacks.current = { onMessage, onLoadStart };
  });

  useImperativeHandle(ref, () => ({
    postMessage: (message) =>
      iframe.current?.contentWindow?.postMessage(
        message,
        window.location.origin,
      ),
  }));

  useEffect(() => {
    callbacks.current.onLoadStart?.();

    const handleMessage = (event: MessageEvent) => {
      if (
        event.source !== iframe.current?.contentWindow ||
        event.origin !== window.location.origin ||
        typeof event.data !== "string"
      )
        return;
      callbacks.current.onMessage?.({ nativeEvent: { data: event.data } });
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <iframe
      ref={iframe}
      name={WEB_VIEW_NAME}
      title="지도"
      // 지도 페이지는 지도를 화면보다 100px 크게 그리므로 스크롤을 막는다.
      scrolling="no"
      src={source.uri}
      onLoad={onLoadEnd}
      style={{ border: 0, width: "100%", height: "100%", ...style }}
    />
  );
});

export default WebView;
