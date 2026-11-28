import { useTranslation } from 'react-i18next'
import './feedback.css'

interface EmptyStateProps {
  message?: string
  icon?: React.ReactNode
  title?: string
}

export function EmptyState({ message, icon, title }: EmptyStateProps) {
  const { t } = useTranslation()
  return (
    <div role="status" className="pg-feedback">
      {icon ? (
        <span className="pg-feedback__icon" aria-hidden="true">{icon}</span>
      ) : (
        <span className="pg-feedback__icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M8 12h8M12 8v8" />
          </svg>
        </span>
      )}
      {title && <p className="pg-feedback__title">{title}</p>}
      <p className="pg-feedback__description">{message ?? t('common.empty')}</p>
    </div>
  )
}
