import { useTranslation } from 'react-i18next'
import type { WeatherRisk } from '../types/weather.schemas'
import { formatDateTime, formatPercent, type AppLocale } from '../utils/intl'
import { findZone } from '../fixtures/farm-context'

interface WeatherRisksGridProps {
  risks: WeatherRisk[] | undefined
  isLoading: boolean
  lang: AppLocale
}

export function WeatherRisksGrid({ risks, isLoading, lang }: WeatherRisksGridProps) {
  const { t } = useTranslation()

  return (
    <section className="weather-section">
      <h2 className="weather-section__title">{t('weather.risks.title')}</h2>

      {isLoading ? (
        <div className="weather-loading" role="status" aria-label={t('common.loading')}>
          <div className="weather-loading__spinner" />
        </div>
      ) : !risks || risks.length === 0 ? (
        <p className="weather-empty">{t('weather.risks.none')}</p>
      ) : (
        <div className="weather-risks-grid">
          {risks.map((risk) => {
            const zone = risk.zoneId ? findZone(risk.zoneId) : null
            return (
              <div key={risk.id} className="weather-risk-card" data-level={risk.level}>
                <div className="weather-risk-card__header">
                  <p className="weather-risk-card__type">
                    {t(`weather.riskTypes.${risk.type}`, { defaultValue: risk.type.replace('_', ' ') })}
                  </p>
                  <span className="weather-risk-badge" data-level={risk.level}>
                    {t(`weather.riskLevels.${risk.level}`, { defaultValue: risk.level })}
                  </span>
                </div>
                <p className="weather-risk-card__detail">
                  {t('weather.risks.probability', { value: formatPercent(risk.probability, lang) })}
                  {zone ? ` · ${zone.name} (${zone.cropName})` : ` · ${t('weather.risks.farmWide')}`}
                </p>
                <p className="weather-risk-card__detail">
                  {formatDateTime(risk.expectedStart, lang)}
                  {risk.expectedEnd ? ` – ${formatDateTime(risk.expectedEnd, lang)}` : ''}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
