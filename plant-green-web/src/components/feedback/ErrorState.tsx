import { useTranslation } from 'react-i18next'
import './feedback.css'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="pg-feedback">
      <span className="pg-feedback__icon pg-feedback__icon--error" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
        </svg>
      </span>
      <p className="pg-feedback__title">{t('common.error')}</p>
      <p className="pg-feedback__description">{message ?? t('common.error')}</p>
      {onRetry && (
        <button type="button" className="pg-feedback__action" onClick={onRetry}>
          {t('common.retry')}
        </button>
      )}
    </div>
  )
}
