import { useWeatherOverview } from './useWeatherOverview'
import { useWeatherForecast } from './useWeatherForecast'
import { useWeatherRisks } from './useWeatherRisks'
import { useWeatherAlerts, useUpdateWeatherAlert } from './useWeatherAlerts'
import { useRecommendations } from './useRecommendations'
import type { HourlyForecast, DailyForecast } from '../types/weather.schemas'

export function useWeatherData(_farmId: string | undefined, lang: 'ar' | 'en') {
  const overview = useWeatherOverview()
  const hourlyQuery = useWeatherForecast('hourly')
  const dailyQuery = useWeatherForecast('daily')
  const risks = useWeatherRisks()
  const alertsQuery = useWeatherAlerts()
  const updateAlertMutation = useUpdateWeatherAlert()
  const recommendations = useRecommendations(lang)

  return {
    overview,
    hourly: (hourlyQuery.data as HourlyForecast[] | undefined) ?? [],
    daily: (dailyQuery.data as DailyForecast[] | undefined) ?? [],
    isLoadingHourly: hourlyQuery.isLoading,
    isLoadingDaily: dailyQuery.isLoading,
    risks,
    alerts: alertsQuery.data?.items ?? [],
    isLoadingAlerts: alertsQuery.isLoading,
    updateAlert: updateAlertMutation.mutate,
    recommendations,
  }
}
