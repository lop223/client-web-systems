import { useQuery } from "@tanstack/react-query";
import type { Coordinates } from "../destinations/types";
import { weatherKeys } from "./weatherKeys";
import { weatherRepository } from "./weatherRepository";

export function useWeatherForecastQuery(
  destinationId: string | undefined,
  coordinates: Coordinates | null | undefined,
) {
  return useQuery({
    queryKey: weatherKeys.byDestination(
      destinationId ?? "",
      coordinates?.lat,
      coordinates?.lng,
    ),
    queryFn: () =>
      weatherRepository.getForecast(
        destinationId!,
        coordinates!.lat,
        coordinates!.lng,
      ),
    enabled: Boolean(destinationId && coordinates),
    staleTime: 1000 * 60 * 15,
  });
}
