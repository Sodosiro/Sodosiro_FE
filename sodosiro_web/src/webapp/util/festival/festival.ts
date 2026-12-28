import springImage from "@/assets/images/festival/spring.png";
import summerImage from "@/assets/images/festival/summer.png";
import autumnImage from "@/assets/images/festival/autumn.png";
import winterImage from "@/assets/images/festival/winter.png";
export const SEASON_IMAGES = {
  spring: { uri: springImage },
  summer: { uri: summerImage },
  autumn: { uri: autumnImage },
  winter: { uri: winterImage },
};

export function getFestivalSeasonImage(date: Date) {
  const month = new Date(date).getMonth() + 1;

  if (month >= 3 && month <= 5) {
    return SEASON_IMAGES.spring;
  }

  if (month >= 6 && month <= 8) {
    return SEASON_IMAGES.summer;
  }

  if (month >= 9 && month <= 11) {
    return SEASON_IMAGES.autumn;
  }

  return SEASON_IMAGES.winter;
}
