import { View, type ViewProps } from "react-native";

type Point = { x: number; y: number };
type Props = ViewProps & {
  colors: string[];
  locations?: number[];
  start?: Point;
  end?: Point;
};

export function LinearGradient({
  colors,
  locations,
  start = { x: 0.5, y: 0 },
  end = { x: 0.5, y: 1 },
  style,
  ...props
}: Props) {
  const angle =
    (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI + 90;
  const stops = colors.map((color, index) =>
    locations ? `${color} ${locations[index] * 100}%` : color,
  );

  return (
    <View
      style={[
        { backgroundImage: `linear-gradient(${angle}deg, ${stops.join(", ")})` },
        style,
      ] as ViewProps["style"]}
      {...props}
    />
  );
}
