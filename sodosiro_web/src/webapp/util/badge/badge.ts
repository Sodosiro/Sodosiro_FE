import badge0 from "@/assets/images/badge/고성.png";
import badge1 from "@/assets/images/badge/삼척.png";
import badge2 from "@/assets/images/badge/양구.png";
import badge3 from "@/assets/images/badge/양양.png";
import badge4 from "@/assets/images/badge/영월.png";
import badge5 from "@/assets/images/badge/정선.png";
import badge6 from "@/assets/images/badge/철원.png";
import badge7 from "@/assets/images/badge/태백.png";
import badge8 from "@/assets/images/badge/평창.png";
import badge9 from "@/assets/images/badge/홍천.png";
import badge10 from "@/assets/images/badge/화천.png";
import badge11 from "@/assets/images/badge/횡성.png";
import badge12 from "@/assets/images/badge/비밀.png";
import { formatRegionName } from "../region/region";

type SodosiName =
  | "고성"
  | "삼척"
  | "양구"
  | "양양"
  | "영월"
  | "정선"
  | "철원"
  | "태백"
  | "평창"
  | "홍천"
  | "화천"
  | "횡성";

export const BADGE_IMAGES = {
  고성: { uri: badge0 },
  삼척: { uri: badge1 },
  양구: { uri: badge2 },
  양양: { uri: badge3 },
  영월: { uri: badge4 },
  정선: { uri: badge5 },
  철원: { uri: badge6 },
  태백: { uri: badge7 },
  평창: { uri: badge8 },
  홍천: { uri: badge9 },
  화천: { uri: badge10 },
  횡성: { uri: badge11 },
  비밀: { uri: badge12 },
};

export function getBadgeImage(badge: BadgeType) {
  if (!badge?.earned) {
    return BADGE_IMAGES["비밀"];
  }

  return BADGE_IMAGES[formatRegionName(badge.name) as SodosiName];
}
