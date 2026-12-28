import BottomActionBar from "@/components/common/BottomActionBar";
import CustomButton from "@/components/common/CustomButton";
import CustomCarousel from "@/components/common/CustomCarousel";
import CustomText from "@/components/common/CustomText";
import Header from "@/components/common/Header";
import { SkeletonLine } from "@/components/common/skeleton/SkeletonLine";
import Spinner from "@/components/common/Spinner";
import NoChanceModal from "@/components/region/NoChanceModal";
import FeatureSpotSection from "@/components/region/section/FeatureSpotSection";
import RecommendMonthSection from "@/components/region/section/RecommendMonthSection";
import RecommendReasonSection from "@/components/region/section/RecommendReasonSection";
import RegionInfoSection from "@/components/region/section/RegionInfoSection";
import TopFoodSection from "@/components/region/section/TopFoodSection";
import { requireLogin } from "@/lib/requireLogin";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAiQuotaQuery } from "@/hooks/query/course";
import { useRegionIntroductionQuery } from "@/hooks/query/region";

import { hasBatchim } from "@/util/word/word";
import { router } from "expo-router";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RouletteResultScreen() {
  const { sigunguId, title } = useLocalSearchParams<{
    sigunguId: string;
    title: string;
  }>();

  const [isModalVisible, setIsModalVisible] = useState(false);

  const { data: regionData, isPending: isRegionPending } =
    useRegionIntroductionQuery(Number(sigunguId));
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data: aiQuotaData, isPending: isAiQuotaPending } = useAiQuotaQuery();
  const chance = aiQuotaData?.data.remaining;

  const particle = hasBatchim(title) ? "으로" : "로";

  const {
    displayName: region,
    intro,
    themeTags,
    recommendationReasons,
    bestSeason,
    foodTags,
    images,
    featuredSpots,
  } = regionData?.data ?? {};

  const handleCreate = () => {
    if (!isAuthenticated) requireLogin();
    else if (!chance) setIsModalVisible(true);
    else router.push({ pathname: "/trip/condition", params: { sigunguId } });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <Header
        title={`${title} 둘러보기`}
        rightComponent={
          !isAuthenticated ? undefined : chance !== undefined ? (
            <View className={`flex-row gap-1 items-center shrink`}>
              <CustomText
                font="body1"
                className={`text-text-muted shrink`}
                numberOfLines={1}
              >
                남은 일정 생성 횟수
              </CustomText>
              <CustomText font="body1" className={`text-text-secondary`}>
                {chance}/5
              </CustomText>
            </View>
          ) : (
            <View>
              <SkeletonLine font="body1" text="남은 일정 생성 횟수 5/5" />
            </View>
          )
        }
      />
      {isRegionPending ? (
        <View className={`flex-1 justify-center items-center`}>
          <Spinner />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          <CustomCarousel
            images={images?.map(
              (image: { imageUrl: string }) => image.imageUrl,
            )}
          />
          <View className={`px-5 gap-8 flex-1`}>
            <RegionInfoSection
              title={region}
              desc={intro}
              keywords={themeTags}
            />
            <RecommendReasonSection reasons={recommendationReasons} />
            <FeatureSpotSection title={region} featureSpots={featuredSpots} />
            <RecommendMonthSection bestSeason={bestSeason} />
            <TopFoodSection topFoods={foodTags} />
          </View>
        </ScrollView>
      )}
      <BottomActionBar>
        <CustomButton
          stretch
          type="primary"
          size="medium"
          title={`${title}${particle} 일정 짜기`}
          loading={isAuthenticated && isAiQuotaPending}
          onPress={handleCreate}
        />
      </BottomActionBar>
      <NoChanceModal
        isModalVisible={isModalVisible}
        setIsModalVisible={setIsModalVisible}
      />
    </SafeAreaView>
  );
}
