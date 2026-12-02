import { useTranslation } from 'react-i18next'
import type { WeatherOverview } from '../types/weather.schemas'
import {
  formatTempC,
  formatPercent,
  formatWindKmh,
  formatRainMm,
  formatNumber,
  formatDateTime,
  type AppLocale,
} from '../utils/intl'

interface WeatherKpiStripProps {
  overview: WeatherOverview | undefined
  isLoading: boolean
  error: unknown
  lang: AppLocale
}

export function WeatherKpiStrip({ overview, isLoading, error, lang }: WeatherKpiStripProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="weather-loading" role="status" aria-label={t('common.loading')}>
        <div className="weather-loading__spinner" />
      </div>
    )
  }

  if (error) {
    const message = error instanceof Error ? error.message : t('common.error')
    return (
      <div className="weather-empty" role="alert">
        {message}
      </div>
    )
  }

  if (!overview) return null

  const { current } = overview

  return (
    <section aria-label={t('weather.currentConditions')}>
      <div className="weather-kpi-strip">
        <div className="weather-kpi">
          <p className="weather-kpi__label">{t('weather.kpi.temperature')}</p>
          <p className="weather-kpi__value">{formatTempC(current.tempC, lang)}</p>
          <p className="weather-kpi__sub">
            {t('weather.kpi.feelsLike', { temp: formatTempC(current.feelsLikeC, lang) })}
          </p>
        </div>

        <div className="weather-kpi">
          <p className="weather-kpi__label">{t('weather.kpi.humidity')}</p>
          <p className="weather-kpi__value">{formatPercent(current.humidity, lang)}</p>
        </div>

        <div className="weather-kpi">
          <p className="weather-kpi__label">{t('weather.kpi.wind')}</p>
          <p className="weather-kpi__value">{formatWindKmh(current.windKmh, lang)}</p>
        </div>

        <div className="weather-kpi">
          <p className="weather-kpi__label">{t('weather.kpi.rainProbability')}</p>
          <p className="weather-kpi__value">{formatPercent(current.rainProbability, lang)}</p>
          {current.rainMm > 0 && (
            <p className="weather-kpi__sub">{formatRainMm(current.rainMm, lang)}</p>
          )}
        </div>

        <div className="weather-kpi">
          <p className="weather-kpi__label">{t('weather.kpi.uvIndex')}</p>
          <p className="weather-kpi__value">{formatNumber(current.uvIndex, lang)}</p>
        </div>

        <div className="weather-kpi">
          <p className="weather-kpi__label">{t('weather.kpi.activeAlerts')}</p>
          <p className="weather-kpi__value">{formatNumber(overview.activeAlerts, lang)}</p>
          <p className="weather-kpi__sub">
            {formatDateTime(overview.observedAt, lang)}
          </p>
        </div>
      </div>
    </section>
  )
}
