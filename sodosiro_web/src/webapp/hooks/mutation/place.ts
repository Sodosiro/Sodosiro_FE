import { postLikePlacesApi } from "@/api/place";
import { requireLogin } from "@/lib/requireLogin";
import { useAuthStore } from "@/stores/useAuthStore";
import { useExploreStore } from "@/stores/useExploreStore";
import { invalidateQueries } from "@/util/query/invalidateQueries";
import { useMutation } from "@tanstack/react-query";

export function useLikePlaceMutation() {
  const { updatePlaceLikeOptimistic, updatePlaceLike } = useExploreStore();

  const { mutate, isPending } = useMutation({
    mutationFn: (contentIds: number[]) => postLikePlacesApi(contentIds),

    onMutate: (contentIds) => {
      updatePlaceLikeOptimistic(contentIds);
    },

    onSuccess: (response, contentIds) => {
      updatePlaceLike(response.data.items);

      contentIds.forEach((contentId) => {
        invalidateQueries([["placeDetail", contentId]]);
      });
      invalidateQueries([["likePlaces"], ["feeds"]]);
    },
  });

  return {
    mutate: (...args: Parameters<typeof mutate>) => {
      // 저장 표시가 먼저 바뀌지 않도록 요청 전에 확인한다.
      if (useAuthStore.getState().isAuthenticated) mutate(...args);
      else requireLogin();
    },
    isPending,
  };
}
