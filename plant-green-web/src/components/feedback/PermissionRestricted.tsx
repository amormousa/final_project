import { useTranslation } from 'react-i18next'
import './feedback.css'

export function PermissionRestricted() {
  const { t } = useTranslation()
  return (
    <div role="alert" className="pg-feedback pg-feedback--page">
      <span className="pg-feedback__icon pg-feedback__icon--warning" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeLinecap="round" />
        </svg>
      </span>
      <p className="pg-feedback__title">{t('common.permissionRestricted')}</p>
      <p className="pg-feedback__description">
        {t('common.permissionDescription', 'You do not have permission to view this page.')}
      </p>
    </div>
  )
}
