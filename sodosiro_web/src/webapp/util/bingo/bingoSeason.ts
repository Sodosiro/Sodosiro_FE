import springImage from "@/assets/images/bingo/spring.png";
import summerImage from "@/assets/images/bingo/summer.png";
import autumnImage from "@/assets/images/bingo/autumn.png";
import winterImage from "@/assets/images/bingo/winter.png";
export const getBingoSeasonText = (season: BingoSeasonType) => {
  return `${season?.year}년 ${season?.seasonType === "SPRING" ? "봄" : season?.seasonType === "SUMMER" ? "여름" : season?.seasonType === "FALL" ? "가을" : "겨울"}`;
};

export const SEASON_IMAGES = {
  spring: { uri: springImage },
  summer: { uri: summerImage },
  autumn: { uri: autumnImage },
  winter: { uri: winterImage },
};

export function getBingoSeasonImage(season: BingoSeasonType) {
  if (season?.seasonType === "SPRING") {
    return SEASON_IMAGES.spring;
  }

  if (season?.seasonType === "SUMMER") {
    return SEASON_IMAGES.summer;
  }

  if (season?.seasonType === "FALL") {
    return SEASON_IMAGES.autumn;
  }

  return SEASON_IMAGES.winter;
}
