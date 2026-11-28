import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import './feedback.css'

export function NotFound() {
  const { t } = useTranslation()
  return (
    <div role="alert" className="pg-feedback pg-feedback--page">
      <span className="pg-feedback__icon" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" strokeLinecap="round" />
          <path d="M11 8v3m0 3h.01" strokeLinecap="round" />
        </svg>
      </span>
      <p className="pg-feedback__title">{t('common.notFound')}</p>
      <p className="pg-feedback__description">
        {t('common.notFoundDescription', 'The page you are looking for does not exist.')}
      </p>
      <Link to="/app" className="pg-feedback__action">
        {t('common.backToDashboard', 'Back to Dashboard')}
      </Link>
    </div>
  )
}

export default NotFound
