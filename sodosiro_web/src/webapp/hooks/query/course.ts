import { getAiQuota, getCourseDetail, getCoursesApi } from "@/api/course";
import { getFeedCandidatesApi } from "@/api/feed";
import { getAlternativeSpotsApi } from "@/api/place";
import { useAuthStore } from "@/stores/useAuthStore";
import { useQuery } from "@tanstack/react-query";

export function useCoursesQuery(status: TripStatus) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: ["courses", status],
    queryFn: () => getCoursesApi(status),
    enabled: isAuthenticated,
  });
}

export function useCoursePlacesQuery(courseId: number | undefined) {
  return useQuery({
    queryKey: ["coursePlaces", courseId],
    queryFn: () => getFeedCandidatesApi(courseId!),
    enabled: !!courseId,
  });
}

export const useCourseDetailQuery = (courseId: number) => {
  return useQuery({
    queryKey: ["courseDetail", courseId],
    queryFn: () => getCourseDetail(courseId!),
    enabled: !!courseId,
  });
};

export function useAlternativeSpotsQuery(contentId?: number | string) {
  return useQuery({
    queryKey: ["alternativeSpots", contentId],
    queryFn: () => getAlternativeSpotsApi({ contentId: contentId! }),
    enabled: !!contentId,
  });
}

export function useAiQuotaQuery() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: ["aiQuota"],
    queryFn: () => getAiQuota(),
    enabled: isAuthenticated,
  });
}
