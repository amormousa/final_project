import { Check, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export interface TeamNotice {
  type: 'success' | 'error'
  message: string
}

interface TeamNotificationProps {
  notice: TeamNotice | null
  onDismiss: () => void
}

export function TeamNotification({ notice, onDismiss }: TeamNotificationProps) {
  const { t } = useTranslation()
  if (!notice) return null

  return (
    <div className={`team-notice team-notice--${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
      <Check size={17} aria-hidden="true" />{notice.message}
      <button type="button" aria-label={t('team.dismissNotice')} onClick={onDismiss}><X size={16} aria-hidden="true" /></button>
    </div>
  )
}
