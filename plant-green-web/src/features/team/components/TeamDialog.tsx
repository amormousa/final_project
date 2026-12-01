import { useEffect, type ReactNode } from 'react'
import { Leaf, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface TeamDialogProps {
  open: boolean
  title: string
  subtitle?: string
  className?: string
  onClose: () => void
  children: ReactNode
}

export function TeamDialog({ open, title, subtitle, className = '', onClose, children }: TeamDialogProps) {
  const { t } = useTranslation()

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, open])

  if (!open) return null
  return (
    <div className="team-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className={`team-dialog ${className}`} role="dialog" aria-modal="true" aria-labelledby="team-dialog-title">
        <header className="team-dialog__header">
          <div className="team-dialog__mark"><Leaf size={20} aria-hidden="true" /></div>
          <div><h2 id="team-dialog-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button type="button" className="team-dialog__close" onClick={onClose} aria-label={t('team.close')}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}
