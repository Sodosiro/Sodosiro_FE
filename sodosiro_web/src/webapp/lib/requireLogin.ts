import { router } from "expo-router";

const RETURN_KEY = "loginReturnPath";

/**
 * 로그인 화면으로 보낸다. 로그인하면 지금 화면으로 돌아온다.
 * 화면 자체에 로그인이 필요하면 replace로, 뒤로가기 때 그 화면을 건너뛰게 한다.
 */
export function requireLogin({ replace = false } = {}) {
  const { pathname, search } = window.location;
  if (pathname === "/login") return;

  sessionStorage.setItem(RETURN_KEY, pathname + search);
  router[replace ? "replace" : "push"]({
    pathname: "/login",
    params: { required: 1 },
  });
}

/** 로그인 후 돌아갈 주소를 꺼낸다. */
export function takeReturnPath() {
  const path = sessionStorage.getItem(RETURN_KEY) ?? "/";
  sessionStorage.removeItem(RETURN_KEY);
  return path;
}
