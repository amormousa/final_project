import { useTranslation } from 'react-i18next'
import type { WeatherAlert } from '../types/weather.schemas'
import { formatDateTime, type AppLocale } from '../utils/intl'

interface WeatherAlertsListProps {
  alerts: WeatherAlert[]
  isLoading: boolean
  onAck: (alertId: string) => void
  onResolve: (alertId: string) => void
  lang: AppLocale
}

export function WeatherAlertsList({
  alerts,
  isLoading,
  onAck,
  onResolve,
  lang,
}: WeatherAlertsListProps) {
  const { t } = useTranslation()

  return (
    <section className="weather-section">
      <h2 className="weather-section__title">{t('weather.alerts.title')}</h2>

      {isLoading ? (
        <div className="weather-loading" role="status" aria-label={t('common.loading')}>
          <div className="weather-loading__spinner" />
        </div>
      ) : alerts.length === 0 ? (
        <p className="weather-empty">{t('weather.alerts.none')}</p>
      ) : (
        <div className="weather-alerts-list">
          {alerts.map((alert) => (
            <div key={alert.id} className="weather-alert-card" data-status={alert.status}>
              <div className="weather-alert-card__info">
                <p className="weather-alert-card__type">
                  {alert.type.replace(/^weather_/, '').replace(/_/g, ' ')}
                </p>
                <p className="weather-alert-card__meta">
                  {t(`weather.alertStatus.${alert.status}`, { defaultValue: alert.status })}
                  {' · '}
                  {formatDateTime(alert.raisedAt, lang)}
                </p>
              </div>
              {alert.status !== 'resolved' && (
                <div className="weather-alert-card__actions">
                  {alert.status === 'open' && (
                    <button
                      type="button"
                      className="weather-alert-btn"
                      onClick={() => onAck(alert.id)}
                    >
                      {t('weather.alerts.ack')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="weather-alert-btn"
                    data-variant="primary"
                    onClick={() => onResolve(alert.id)}
                  >
                    {t('weather.alerts.resolve')}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
