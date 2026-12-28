import { useRef, useState, type RefObject } from "react";
import type {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  View,
} from "react-native";

type TabType = "이용 정보" | "리뷰" | "함께 추천";

// 앱의 onLayout은 위쪽 내용이 늘어나도 다시 불리지만 웹은 그렇지 않아,
// 필요할 때 DOM에서 스크롤 내용 기준 위치를 읽는다.
const getPosition = (ref: RefObject<View | null>) => {
  const section = ref.current as unknown as HTMLElement | null;
  const start = section?.offsetTop ?? 0;
  return { start, end: start + (section?.offsetHeight ?? 0) };
};

export function usePlaceDetailTab() {
  const scrollRef = useRef<ScrollView>(null);
  const infoRef = useRef<View>(null);
  const reviewRef = useRef<View>(null);
  const recommendRef = useRef<View>(null);
  const isScrolling = useRef(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentTab, setCurrentTab] = useState<TabType>("이용 정보");

  const moveToSection = (tab: TabType) => {
    const ref =
      tab === "이용 정보" ? infoRef : tab === "리뷰" ? reviewRef : recommendRef;

    setCurrentTab(tab);

    isScrolling.current = true;

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollRef.current?.scrollTo({
      y: getPosition(ref).start - 40,
      animated: true,
    });

    scrollTimeoutRef.current = setTimeout(() => {
      isScrolling.current = false;
      scrollTimeoutRef.current = null;
    }, 1000);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isScrolling.current) return;

    const scrollY = event.nativeEvent.contentOffset.y;
    const screenBottom = scrollY + event.nativeEvent.layoutMeasurement.height;

    if (screenBottom >= getPosition(recommendRef).end) {
      setCurrentTab("함께 추천");
    } else if (screenBottom >= getPosition(reviewRef).end) {
      setCurrentTab("리뷰");
    } else {
      setCurrentTab("이용 정보");
    }
  };

  return {
    scrollRef,
    infoRef,
    reviewRef,
    recommendRef,
    currentTab,
    moveToSection,
    handleScroll,
  };
}
