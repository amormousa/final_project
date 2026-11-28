import { useTranslation } from 'react-i18next'
import type { Recommendation } from '../types/weather.schemas'
import { formatDateTime, type AppLocale } from '../utils/intl'

interface WeatherRecommendationsProps {
  recommendations: Recommendation[] | undefined
  isLoading: boolean
  lang: AppLocale
}

export function WeatherRecommendations({
  recommendations,
  isLoading,
  lang,
}: WeatherRecommendationsProps) {
  const { t } = useTranslation()

  return (
    <section className="weather-section">
      <h2 className="weather-section__title">{t('weather.recommendations.title')}</h2>

      {isLoading ? (
        <div className="weather-loading" role="status" aria-label={t('common.loading')}>
          <div className="weather-loading__spinner" />
        </div>
      ) : !recommendations || recommendations.length === 0 ? (
        <p className="weather-empty">{t('weather.recommendations.none')}</p>
      ) : (
        <div className="weather-recs-list">
          {recommendations.map((rec) => (
            <div key={rec.id} className="weather-rec-card">
              <span className="weather-rec-card__priority">
                {t('weather.recommendations.priority', { priority: rec.priority })}
                {' · '}
                {t('weather.recommendations.validUntil', { time: formatDateTime(rec.validUntil, lang) })}
              </span>
              <p className="weather-rec-card__text">{rec.explanation}</p>
              {rec.actionKeys.length > 0 && (
                <div className="weather-rec-card__actions">
                  {rec.actionKeys.map((key) => (
                    <span key={key} className="weather-rec-action-tag">
                      {t(key, { defaultValue: key.split('.').pop() ?? key })}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
