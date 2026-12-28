import activityImage from "@/assets/images/category/activity.png";
import attractionImage from "@/assets/images/category/attraction.png";
import cafeImage from "@/assets/images/category/cafe.png";
import natureImage from "@/assets/images/category/nature.png";
import restaurantImage from "@/assets/images/category/restaurant.png";
import shoppingImage from "@/assets/images/category/shopping.png";
import accommodationImage from "@/assets/images/category/accommodation.png";
export const Categories: CategoryType[] = [
  "all",
  "activity",
  "attraction",
  "cafe",
  "nature",
  "restaurant",
  "shopping",
  "accommodation",
];

export const DEFAULT_IMAGES: Record<CategoryTypeWithoutAll, { uri: string }> = {
  activity: { uri: activityImage },
  attraction: { uri: attractionImage },
  cafe: { uri: cafeImage },
  nature: { uri: natureImage },
  restaurant: { uri: restaurantImage },
  shopping: { uri: shoppingImage },
  accommodation: { uri: accommodationImage },
};
