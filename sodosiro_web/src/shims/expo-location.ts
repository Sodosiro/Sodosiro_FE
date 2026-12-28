export const Accuracy = { Balanced: 3, High: 4, BestForNavigation: 6 };

type Options = { accuracy?: number };
type WatchOptions = Options & {
  distanceInterval?: number;
  timeInterval?: number;
};
export type LocationSubscription = { remove: () => void };

const toPositionOptions = ({ accuracy = 0 }: Options): PositionOptions => ({
  enableHighAccuracy: accuracy >= Accuracy.High,
  timeout: 15000,
  maximumAge: 5000,
});

export const getCurrentPositionAsync = (options: Options = {}) =>
  new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(
      resolve,
      reject,
      toPositionOptions(options),
    ),
  );

/** 브라우저에는 권한만 따로 요청하는 API가 없어 위치를 한 번 조회해 확인한다. */
export const requestForegroundPermissionsAsync = async () => {
  if (!navigator.geolocation) return { status: "denied" };
  try {
    await getCurrentPositionAsync();
    return { status: "granted" };
  } catch (error) {
    const { code } = error as GeolocationPositionError;
    return { status: code === 1 ? "denied" : "granted" };
  }
};

export const watchPositionAsync = async (
  options: WatchOptions,
  onChange: (position: GeolocationPosition) => void,
): Promise<LocationSubscription> => {
  const id = navigator.geolocation.watchPosition(
    onChange,
    undefined,
    toPositionOptions(options),
  );
  return { remove: () => navigator.geolocation.clearWatch(id) };
};
