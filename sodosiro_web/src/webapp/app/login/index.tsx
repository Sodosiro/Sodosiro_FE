import loginHeroImage from "@/assets/images/login_hero.png";
import { KakaoLogo, LeftIcon } from "@/assets/svgs";
import AnimatedButton from "@/components/common/animated/AnimatedButton";
import CustomText from "@/components/common/CustomText";
import { useToast } from "@/contexts/ToastProvider";
import { finishKakaoLogin, startKakaoLogin } from "@/lib/kakao";
import { useAuthStore } from "@/stores/useAuthStore";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const login = useAuthStore((state) => state.login);

  const { showToast } = useToast();
  const { required } = useLocalSearchParams<{ required?: string }>();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const finishLogin = async () => {
      setIsLoading(true);
      try {
        const data = await finishKakaoLogin();
        if (!data) return;
        await login(data.accessToken, data.refreshToken);
      } catch (error) {
        console.error(error);
        showToast("로그인에 실패했어요. 다시 시도해주세요.");
      } finally {
        setIsLoading(false);
      }
    };

    if (required) showToast("로그인이 필요한 기능입니다.");
    finishLogin();
    // 카카오에서 돌아온 직후 한 번만 실행한다.
     
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <View className={`px-5 py-3 h-16 flex-row items-center gap-2`}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <LeftIcon color="#1A1A1A" />
        </Pressable>
        <Text
          className={`font-gmarket-sans-medium text-[20px] text-text-primary shrink-0`}
        >
          소도시로
        </Text>
      </View>
      <ScrollView className={`w-screen`} contentContainerClassName={`grow`}>
        <View className={`w-screen aspect-square`}>
          <Image
            source={{ uri: loginHeroImage }}
            className={`w-full h-full`}
            resizeMode="contain"
          />
        </View>

        <View className={`px-5 py-8 flex-1 justify-between gap-4`}>
          <View className={`gap-6 flex-1`}>
            <CustomText font="display">
              강원도 숨은 명소로{"\n"}여행을 떠나요!
            </CustomText>
            <CustomText font="body1" className={`text-text-muted`}>
              소도시부터 숨은 명소까지{"\n"}내 취향에 맞는 여행지를
              추천해드려요.
            </CustomText>
          </View>
          <AnimatedButton
            backgroundColor={["#fee500", "#EFD800"]}
            className={`w-full py-4 flex-row gap-2.5 items-center justify-center rounded-xl bg-[#fee500]`}
            onPress={startKakaoLogin}
            loading={isLoading}
            disabled={isLoading}
          >
            <KakaoLogo />
            <CustomText font="body1" className={`shrink-0 pr-0.5`}>
              카카오 로그인
            </CustomText>
          </AnimatedButton>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
