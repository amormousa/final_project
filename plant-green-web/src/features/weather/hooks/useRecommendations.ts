import { useQuery } from "@tanstack/react-query";
import { weatherApi } from "../api/weather.api";
import { weatherKeys, useSelectedFarmId } from "./keys-and-farm";

export function useRecommendations(lang: "ar" | "en") {
  const farmId = useSelectedFarmId();

  return useQuery({
    // lang is in the key: switching the app language must refetch
    // localized text, not read a stale cached translation.
    queryKey: weatherKeys.recommendations(farmId ?? "none", lang),
    queryFn: ({ signal }) => weatherApi.getRecommendations(farmId!, lang, { signal }),
    enabled: Boolean(farmId),
    staleTime: 10 * 60_000,
  });
}
