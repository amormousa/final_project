import { useTranslation } from 'react-i18next'
import './feedback.css'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  /** Override aria-label */
  label?: string
}

export function LoadingSpinner({ size = 'md', label }: LoadingSpinnerProps) {
  const { t } = useTranslation()
  const sizeClass = size === 'sm' ? ' pg-spinner--sm' : size === 'lg' ? ' pg-spinner--lg' : ''
  return (
    <div
      role="status"
      aria-label={label ?? t('common.loading')}
      className={`pg-spinner${sizeClass}`}
    />
  )
}
