 
// 앱의 expo-router API를 브라우저 히스토리 위에 구현한다.
// 앱처럼 이전 화면을 유지하기 위해 히스토리 항목을 스택(entries)으로 관리한다.
import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type EffectCallback,
} from "react";
import { runBackHandlers } from "./backHandler";

type Params = Record<string, string | string[]>;
export type Href =
  | string
  | { pathname: string; params?: Record<string, unknown> };

export type Entry = {
  /** 브라우저 히스토리에서의 위치 */
  idx: number;
  key: string;
  pathname: string;
  params: Params;
};

const toUrl = (href: Href) => {
  const { pathname, params = {} } =
    typeof href === "string" ? { pathname: href } : href;
  const rest = new URLSearchParams();
  let path = pathname;

  for (const [key, value] of Object.entries(params as object)) {
    if (value === undefined || value === null) continue;
    if (path.includes(`[${key}]`)) {
      path = path.replace(`[${key}]`, encodeURIComponent(String(value)));
    } else {
      [value].flat().forEach((item) => rest.append(key, String(item)));
    }
  }

  // "(tabs)" 같은 그룹 이름은 주소에 드러나지 않는다.
  path = path.replace(/\/\([^)]+\)/g, "") || "/";
  const query = rest.toString();
  return query ? `${path}${path.includes("?") ? "&" : "?"}${query}` : path;
};

let sequence = 0;

const createEntry = (idx: number): Entry => {
  const params: Params = {};
  const search = new URLSearchParams(window.location.search);
  for (const key of new Set(search.keys())) {
    const values = search.getAll(key);
    params[key] = values.length > 1 ? values : values[0];
  }
  return {
    idx,
    key: `screen-${sequence++}`,
    pathname: window.location.pathname.replace(/(.)\/+$/, "$1"),
    params,
  };
};

let entries: Entry[] = [createEntry(window.history.state?.idx ?? 0)];
const listeners = new Set<() => void>();
const top = () => entries[entries.length - 1];

const update = (next: Entry[]) => {
  entries = next;
  listeners.forEach((listener) => listener());
};

export const useEntries = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => entries,
  );

// history.go()는 비동기라서, 끝나기 전에 요청된 이동은 순서대로 미뤄 둔다.
let isMoving = false;
let isRestoring = false;
let queue: (() => void)[] = [];

const enqueue = (action: () => void) => {
  if (isMoving) queue.push(action);
  else action();
};

const go = (delta: number) => {
  isMoving = true;
  window.history.go(delta);
};

window.addEventListener("popstate", (event) => {
  const idx: number = event.state?.idx ?? 0;

  if (isRestoring) {
    isRestoring = false;
    return;
  }

  // 사용자가 누른 뒤로가기: 바텀시트나 모달이 열려 있으면 그것만 닫는다.
  if (!isMoving && idx < top().idx && runBackHandlers()) {
    isRestoring = true;
    window.history.go(top().idx - idx);
    return;
  }

  isMoving = false;
  const remaining = entries.filter((entry) => entry.idx <= idx);
  update(
    remaining[remaining.length - 1]?.idx === idx
      ? remaining
      : [...remaining, createEntry(idx)],
  );

  const pending = queue;
  queue = [];
  pending.forEach(enqueue);
});

const navigate = (href: Href, replace: boolean) =>
  enqueue(() => {
    const idx = top().idx + (replace ? 0 : 1);
    const method = replace ? "replaceState" : "pushState";
    window.history[method]({ idx }, "", toUrl(href));
    update([...(replace ? entries.slice(0, -1) : entries), createEntry(idx)]);
  });

export const router = {
  push: (href: Href) => navigate(href, false),
  navigate: (href: Href) => navigate(href, false),
  replace: (href: Href) => navigate(href, true),
  back: () =>
    enqueue(() => {
      // 주소로 바로 들어와 돌아갈 화면이 없으면 홈으로 보낸다.
      if (top().idx > 0) go(-1);
      else router.replace("/");
    }),
  canGoBack: () => true,
  canDismiss: () => entries.length > 1,
  dismissAll: () =>
    enqueue(() => {
      const delta = entries[0].idx - top().idx;
      if (delta < 0) go(delta);
    }),
};

type Screen = { params: Params; focused: boolean };
export const ScreenContext = createContext<Screen>({
  params: {},
  focused: true,
});

export const useLocalSearchParams = <T,>() =>
  useContext(ScreenContext).params as T;

export const useFocusEffect = (effect: EffectCallback) => {
  const { focused } = useContext(ScreenContext);
  useEffect(() => {
    if (focused) return effect();
  }, [effect, focused]);
};

export const useNavigation = () => ({
  canGoBack: router.canGoBack,
  goBack: router.back,
});

export const TAB_PATHS = {
  index: "/",
  explore: "/explore",
  trip: "/trip",
  feed: "/feed",
  mypage: "/mypage",
} as const;

export type TabName = keyof typeof TAB_PATHS;

export const getTabName = (pathname: string) =>
  (Object.keys(TAB_PATHS) as TabName[]).find(
    (name) => TAB_PATHS[name] === pathname,
  );

export const useSegments = (): string[] => {
  const { pathname } = useEntries().at(-1)!;
  return getTabName(pathname)
    ? ["(tabs)"]
    : pathname.split("/").filter(Boolean);
};

export type BottomTabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: any;
};
