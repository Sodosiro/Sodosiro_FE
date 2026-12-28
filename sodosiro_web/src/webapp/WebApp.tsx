import { getMeApi } from "@/api/user";
import BottomBar from "@/components/bottombar/BottomBar";
import NetworkStatusListener from "@/components/network/NetworkStatusListener";
import { NotificationProvider } from "@/components/notification/NotificationProvider";
import { ToastProvider } from "@/contexts/ToastProvider";
import { useNotificationsQuery } from "@/hooks/query/notification";
import { usePlacesQuery } from "@/hooks/query/place";
import { useLocation } from "@/hooks/useLocation";
import { queryClient } from "@/lib/queryClient";
import { requireLogin, takeReturnPath } from "@/lib/requireLogin";
import { useAuthStore } from "@/stores/useAuthStore";
import { useExploreStore } from "@/stores/useExploreStore";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { useUserStore } from "@/stores/useUserStore";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { PortalProvider } from "@gorhom/portal";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  getTabName,
  router,
  ScreenContext,
  TAB_PATHS,
  useEntries,
  type Entry,
  type TabName,
} from "expo-router";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../shims/mouseDragScroll";
import FestivalScreen from "./app/(home)/festival";
import NotificationScreen from "./app/(home)/notification";
import PopularScreen from "./app/(home)/popular";
import ExploreTab from "./app/(tabs)/explore";
import FeedTab from "./app/(tabs)/feed";
import HomeTab from "./app/(tabs)/index";
import MypageTab from "./app/(tabs)/mypage";
import TripTab from "./app/(tabs)/trip";
import NearbyLikedScreen from "./app/explore/nearbyLiked";
import SearchScreen from "./app/explore/search";
import FeedCreateScreen from "./app/feed/create";
import FeedDetailScreen from "./app/feed/feedDetail";
import FeedModifyScreen from "./app/feed/modify";
import LoginScreen from "./app/login";
import BadgeScreen from "./app/mypage/badge";
import BingoScreen from "./app/mypage/bingo";
import EditScreen from "./app/mypage/edit";
import MyFeedScreen from "./app/mypage/feed";
import LikeScreen from "./app/mypage/like";
import MyReviewScreen from "./app/mypage/review";
import AccountScreen from "./app/mypage/setting/account";
import NotificationSettingScreen from "./app/mypage/setting/notification";
import PolicyScreen from "./app/mypage/setting/policy";
import TermsScreen from "./app/mypage/setting/terms";
import WithdrawScreen from "./app/mypage/setting/withdraw";
import PlaceScreen from "./app/place/[placeId]";
import PhotoScreen from "./app/place/[placeId]/photo";
import ReviewScreen from "./app/place/[placeId]/review";
import ReviewModifyScreen from "./app/place/[placeId]/reviewModify";
import ReviewWriteScreen from "./app/place/[placeId]/reviewWrite";
import RouletteScreen from "./app/roulette";
import RouletteResultScreen from "./app/roulette/result";
import SelectRegionScreen from "./app/roulette/selectRegion";
import ConditionScreen from "./app/trip/condition";
import TimelineScreen from "./app/trip/timeline";
import { APP_MAX_WIDTH } from "./constants/Layout";
import "./global.css";

configureReanimatedLogger({ level: ReanimatedLogLevel.warn, strict: false });

document.documentElement.classList.add("webapp");
document.documentElement.style.setProperty(
  "--app-max-width",
  `${APP_MAX_WIDTH}px`,
);

const TABS: Record<TabName, ComponentType> = {
  index: HomeTab,
  explore: ExploreTab,
  trip: TripTab,
  feed: FeedTab,
  mypage: MypageTab,
};
const TAB_NAMES = Object.keys(TABS) as TabName[];

const SCREENS: Record<string, ComponentType> = {
  "/festival": FestivalScreen,
  "/notification": NotificationScreen,
  "/popular": PopularScreen,
  "/explore/search": SearchScreen,
  "/explore/nearbyLiked": NearbyLikedScreen,
  "/feed/create": FeedCreateScreen,
  "/feed/modify": FeedModifyScreen,
  "/feed/feedDetail": FeedDetailScreen,
  "/mypage/edit": EditScreen,
  "/mypage/feed": MyFeedScreen,
  "/mypage/like": LikeScreen,
  "/mypage/bingo": BingoScreen,
  "/mypage/badge": BadgeScreen,
  "/mypage/review": MyReviewScreen,
  "/mypage/setting/account": AccountScreen,
  "/mypage/setting/notification": NotificationSettingScreen,
  "/mypage/setting/policy": PolicyScreen,
  "/mypage/setting/terms": TermsScreen,
  "/mypage/setting/withdraw": WithdrawScreen,
  "/place/[placeId]": PlaceScreen,
  "/place/[placeId]/photo": PhotoScreen,
  "/place/[placeId]/review": ReviewScreen,
  "/place/[placeId]/reviewModify": ReviewModifyScreen,
  "/place/[placeId]/reviewWrite": ReviewWriteScreen,
  "/login": LoginScreen,
  "/roulette": RouletteScreen,
  "/roulette/result": RouletteResultScreen,
  "/roulette/selectRegion": SelectRegionScreen,
  "/trip/condition": ConditionScreen,
  "/trip/timeline": TimelineScreen,
};

// 서버가 로그인 없이 조회를 허용하는 화면. 나머지는 로그인해야 열린다.
const PUBLIC_SCREENS = [
  "/",
  "/explore",
  "/explore/search",
  "/festival",
  "/popular",
  "/login",
  "/mypage/setting/policy",
  "/mypage/setting/terms",
  "/roulette",
  "/roulette/result",
  "/roulette/selectRegion",
];
const isPublic = (pathname: string) =>
  PUBLIC_SCREENS.includes(pathname) || /^\/place\/[^/]+$/.test(pathname);

const matchScreen = ({ pathname, params }: Entry) => {
  const placeId = pathname.match(/^\/place\/([^/]+)/)?.[1];
  const pattern = placeId
    ? pathname.replace(`/place/${placeId}`, "/place/[placeId]")
    : pathname;
  const Component = SCREENS[pattern];

  return (
    Component && {
      Component,
      params: placeId
        ? { ...params, placeId: decodeURIComponent(placeId) }
        : params,
    }
  );
};

/** 가려진 화면도 앱처럼 상태와 스크롤 위치를 유지하도록 화면에서만 숨긴다. */
function Layer({
  visible,
  children,
}: {
  visible: boolean;
  children: ReactNode;
}) {
  return (
    <div className="webapp-layer" data-hidden={!visible} inert={!visible}>
      {children}
    </div>
  );
}

function Tabs({
  current,
  entries,
  focused,
}: {
  current: TabName;
  entries: Entry[];
  focused: boolean;
}) {
  const setAllPlaces = useExploreStore((state) => state.setAllPlaces);
  const setIsPlacesPending = useExploreStore(
    (state) => state.setIsPlacesPending,
  );
  const setHasUnreadNotification = useNotificationStore(
    (state) => state.setHasUnreadNotification,
  );
  const { data: notificationData } = useNotificationsQuery();
  const { data: allPlaceData } = usePlacesQuery("all", undefined, 10000);

  const [visited, setVisited] = useState<TabName[]>([current]);
  if (!visited.includes(current)) setVisited([...visited, current]);

  useEffect(() => {
    const places = allPlaceData?.data.items;
    if (places) setAllPlaces(places);
    setIsPlacesPending(false);
  }, [allPlaceData, setAllPlaces, setIsPlacesPending]);

  useEffect(() => {
    const unreadCount = notificationData?.pages[0].data.unreadCount ?? 0;
    setHasUnreadNotification(unreadCount > 0);
  }, [notificationData, setHasUnreadNotification]);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {TAB_NAMES.filter((name) => visited.includes(name)).map((name) => {
          const Tab = TABS[name];
          const params =
            entries.findLast((entry) => getTabName(entry.pathname) === name)
              ?.params ?? {};

          return (
            <Layer key={name} visible={name === current}>
              <ScreenContext
                value={{ params, focused: focused && name === current }}
              >
                <Tab />
              </ScreenContext>
            </Layer>
          );
        })}
      </View>
      <BottomBar
        state={{
          index: TAB_NAMES.indexOf(current),
          routes: TAB_NAMES.map((name) => ({ key: name, name })),
        }}
        navigation={{
          emit: () => ({ defaultPrevented: false }),
          navigate: (name: TabName) => router.push(TAB_PATHS[name]),
        }}
      />
    </View>
  );
}

function Screens() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const allEntries = useEntries();
  const top = allEntries[allEntries.length - 1];
  const entries = isAuthenticated
    ? allEntries
    : allEntries.filter((entry) => isPublic(entry.pathname));
  const isUnknown = !getTabName(top.pathname) && !matchScreen(top);

  useEffect(() => {
    // 예전 웹의 회원 탈퇴 주소는 앱과 같은 탈퇴 화면으로 연결한다.
    if (top.pathname === "/withdraw") {
      router.replace("/mypage/setting/withdraw");
    } else if (isUnknown) {
      router.replace("/");
    } else if (!isAuthenticated && !isPublic(top.pathname)) {
      requireLogin({ replace: true });
    } else if (isAuthenticated && window.location.pathname === "/login") {
      router.replace(takeReturnPath());
    }
  }, [top.pathname, isUnknown, isAuthenticated]);

  const tab = entries.findLast((entry) => getTabName(entry.pathname));

  return (
    <>
      {/* 탭의 장소·알림 데이터를 다른 화면도 쓰므로 항상 유지한다. */}
      <Layer visible={tab === top}>
        <Tabs
          current={(tab && getTabName(tab.pathname)) ?? "index"}
          entries={entries}
          focused={tab === top}
        />
      </Layer>
      {entries.map((entry) => {
        const screen = matchScreen(entry);
        if (!screen) return null;

        return (
          <Layer key={entry.key} visible={entry === top}>
            <ScreenContext
              value={{ params: screen.params, focused: entry === top }}
            >
              <screen.Component />
            </ScreenContext>
          </Layer>
        );
      })}
    </>
  );
}

export default function WebApp() {
  const initialize = useAuthStore((state) => state.initialize);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const setUser = useUserStore((state) => state.setUser);

  useLocation();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isAuthenticated) getMeApi().then(setUser).catch(console.error);
  }, [isAuthenticated, setUser]);

  if (isLoading) {
    return (
      <View className="h-screen items-center justify-center bg-white">
        <ActivityIndicator size={24} color="#1a1a1a" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: "white" }}>
          <NotificationProvider>
            <ToastProvider>
              <NetworkStatusListener />
              <PortalProvider>
                <BottomSheetModalProvider>
                  {/* 로그인 상태가 바뀌면 화면을 새로 만들어 데이터를 다시 불러온다. */}
                  <Screens key={String(isAuthenticated)} />
                </BottomSheetModalProvider>
              </PortalProvider>
            </ToastProvider>
          </NotificationProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
