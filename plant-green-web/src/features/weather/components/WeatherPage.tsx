import { useTranslation } from 'react-i18next'
import { useFarmContext } from '../../header/hooks/useFarmContext'
import { isSampleData } from '../api/weather.api'
import { useWeatherData } from '../hooks/useWeatherData'
import { WeatherKpiStrip } from './WeatherKpiStrip'
import { WeatherForecastStrip } from './WeatherForecastStrip'
import { WeatherRisksGrid } from './WeatherRisksGrid'
import { WeatherAlertsList } from './WeatherAlertsList'
import { WeatherRecommendations } from './WeatherRecommendations'
import { ScenarioSelector } from './ScenarioSelector'
import './WeatherPage.css'

export default function WeatherPage() {
  const { t, i18n } = useTranslation()
  const { selectedFarm } = useFarmContext()
  const farmId = selectedFarm?.id
  const lang: 'ar' | 'en' = i18n.resolvedLanguage?.startsWith('ar') ? 'ar' : 'en'

  const data = useWeatherData(farmId, lang)

  if (!farmId) {
    return (
      <div className="weather-page">
        <p className="weather-empty">{t('weather.selectFarm')}</p>
      </div>
    )
  }

  return (
    <div className="weather-page">
      {/* Header */}
      <div className="weather-page__header">
        <h1 className="weather-page__title">{t('weather.title')}</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isSampleData && (
            <span className="weather-page__badge">{t('weather.sampleData')}</span>
          )}
          <ScenarioSelector />
        </div>
      </div>

      {/* Current conditions KPI strip */}
      <WeatherKpiStrip
        overview={data.overview.data}
        isLoading={data.overview.isLoading}
        error={data.overview.error}
        lang={lang}
      />

      {/* Forecast */}
      <WeatherForecastStrip
        hourly={data.hourly}
        daily={data.daily}
        isLoadingHourly={data.isLoadingHourly}
        isLoadingDaily={data.isLoadingDaily}
        lang={lang}
      />

      {/* Risks */}
      <WeatherRisksGrid
        risks={data.risks.data}
        isLoading={data.risks.isLoading}
        lang={lang}
      />

      {/* Alerts */}
      <WeatherAlertsList
        alerts={data.alerts}
        isLoading={data.isLoadingAlerts}
        onAck={(alertId) => data.updateAlert({ alertId, status: 'acked' })}
        onResolve={(alertId) => data.updateAlert({ alertId, status: 'resolved' })}
        lang={lang}
      />

      {/* Recommendations */}
      <WeatherRecommendations
        recommendations={data.recommendations.data}
        isLoading={data.recommendations.isLoading}
        lang={lang}
      />
    </div>
  )
}
