export const WEB_VIEW_NAME = "SodosiroAppWebView";

/** 웹앱이 지도를 띄운 iframe 안인지 여부 */
const isMapFrame = () =>
  window.parent !== window && window.name === WEB_VIEW_NAME;

export const isWebView = (): boolean =>
  navigator.userAgent.includes(WEB_VIEW_NAME) || isMapFrame();

/** iframe 안에서도 앱 웹뷰와 같은 방식으로 메시지를 보낼 수 있게 한다. */
export const connectMapFrame = () => {
  if (!isMapFrame()) return;

  window.ReactNativeWebView = {
    postMessage: (message) =>
      window.parent.postMessage(message, window.location.origin),
  };
};
