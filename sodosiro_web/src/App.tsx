import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Marker from "./pages/Index";
import Navigation from "./pages/navigation";
import PrivacyPolicy from "./pages/policy";
import { isWebView } from "./util/webView";

// 앱 웹뷰에는 필요 없는 코드라서 웹으로 접속했을 때만 불러온다.
const WebApp = lazy(() => import("./webapp/WebApp"));

export default function App() {
  return (
    <Routes>
      {isWebView() ? (
        <>
          <Route path="/" element={<Marker />} />
          <Route path="/navigation" element={<Navigation />} />
        </>
      ) : (
        <Route
          path="*"
          element={
            <Suspense>
              <WebApp />
            </Suspense>
          }
        />
      )}
      <Route path="/policy" element={<PrivacyPolicy />} />
    </Routes>
  );
}
