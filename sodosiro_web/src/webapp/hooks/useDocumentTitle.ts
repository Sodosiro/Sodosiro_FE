import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

const DEFAULT_TITLE = "소도시로 | 강원도 소도시 여행";

/** 화면이 보이는 동안 브라우저 탭 제목을 바꾼다. */
export function useDocumentTitle(title?: string) {
  useFocusEffect(
    useCallback(() => {
      document.title = title ? `${title} | 소도시로` : DEFAULT_TITLE;
      return () => {
        document.title = DEFAULT_TITLE;
      };
    }, [title]),
  );
}
