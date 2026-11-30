import { useQuery } from "@tanstack/react-query";
import { weatherApi } from "../api/weather.api";
import { weatherKeys, useSelectedFarmId } from "./keys-and-farm";

export function useWeatherOverview() {
  const farmId = useSelectedFarmId();

  return useQuery({
    queryKey: weatherKeys.overview(farmId ?? "none"),
    queryFn: ({ signal }) => weatherApi.getOverview(farmId!, { signal }),
    enabled: Boolean(farmId),
    staleTime: 5 * 60_000,
    refetchInterval: 15 * 60_000,
  });
}
