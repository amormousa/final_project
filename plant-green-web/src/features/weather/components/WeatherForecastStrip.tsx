import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HourlyForecast, DailyForecast, Granularity } from '../types/weather.schemas'
import { formatTempC, formatPercent, formatHour, formatDate, type AppLocale } from '../utils/intl'

interface WeatherForecastStripProps {
  hourly: HourlyForecast[]
  daily: DailyForecast[]
  isLoadingHourly: boolean
  isLoadingDaily: boolean
  lang: AppLocale
}

export function WeatherForecastStrip({
  hourly,
  daily,
  isLoadingHourly,
  isLoadingDaily,
  lang,
}: WeatherForecastStripProps) {
  const { t } = useTranslation()
  const [granularity, setGranularity] = useState<Granularity>('hourly')

  const isLoading = granularity === 'hourly' ? isLoadingHourly : isLoadingDaily

  return (
    <section className="weather-section">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <h2 className="weather-section__title">{t('weather.forecast.title')}</h2>
        <div className="weather-section__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={granularity === 'hourly'}
            className="weather-section__tab"
            data-active={granularity === 'hourly'}
            onClick={() => setGranularity('hourly')}
          >
            {t('weather.forecast.hourly')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={granularity === 'daily'}
            className="weather-section__tab"
            data-active={granularity === 'daily'}
            onClick={() => setGranularity('daily')}
          >
            {t('weather.forecast.daily')}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="weather-loading" role="status" aria-label={t('common.loading')}>
          <div className="weather-loading__spinner" />
        </div>
      ) : granularity === 'hourly' ? (
        <div className="weather-forecast-strip">
          {hourly.map((item) => (
            <div key={item.time} className="weather-forecast-card">
              <span className="weather-forecast-card__time">{formatHour(item.time, lang)}</span>
              <span className="weather-forecast-card__temp">{formatTempC(item.tempC, lang)}</span>
              <span className="weather-forecast-card__detail">
                {formatPercent(item.humidity, lang)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="weather-forecast-strip">
          {daily.map((item) => (
            <div key={item.date} className="weather-forecast-card">
              <span className="weather-forecast-card__time">{formatDate(item.date, lang)}</span>
              <span className="weather-forecast-card__temp">{formatTempC(item.tempMaxC, lang)}</span>
              <span className="weather-forecast-card__detail">
                {formatTempC(item.tempMinC, lang)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
