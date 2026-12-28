import { loginWithKakaoApi } from "@/api/auth";

const STATE_KEY = "kakaoLoginState";

/** 카카오 로그인 페이지로 이동한다. 로그인 후 /login?code=...로 돌아온다. */
export function startKakaoLogin() {
  const state = crypto.randomUUID();
  sessionStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: import.meta.env.VITE_KAKAO_REST_API_KEY,
    redirect_uri: import.meta.env.VITE_KAKAO_REDIRECT_URI,
    response_type: "code",
    state,
  });
  window.location.href = `https://kauth.kakao.com/oauth/authorize?${params}`;
}

/** 카카오에서 돌아온 주소라면 인가 코드로 로그인하고, 아니면 null을 반환한다. */
export async function finishKakaoLogin(): Promise<LoginResponse | null> {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  const isCanceled = params.get("error") === "access_denied";
  const state = sessionStorage.getItem(STATE_KEY);

  if (!code && !params.has("error")) return null;

  // 인가 코드는 한 번만 쓸 수 있으므로 새로고침해도 다시 쓰지 않게 지운다.
  sessionStorage.removeItem(STATE_KEY);
  window.history.replaceState(window.history.state, "", "/login");

  if (isCanceled) return null;
  if (!code || !state || params.get("state") !== state) {
    throw new Error("카카오 로그인 응답이 올바르지 않습니다.");
  }
  return loginWithKakaoApi(code);
}
