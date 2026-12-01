import { Plus, ShieldCheck, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface TeamStatsProps {
  memberCount: number
  roleCount: number
  onAddMember: () => void
  onAddRole: () => void
}

export function TeamStats({ memberCount, roleCount, onAddMember, onAddRole }: TeamStatsProps) {
  const { t } = useTranslation()
  return (
    <section className="team-stat-grid" aria-label={t('team.title')}>
      <article className="team-stat-card">
        <span className="team-stat-card__icon"><Users size={20} aria-hidden="true" /></span>
        <span className="team-stat-card__value">{memberCount}</span>
        <span className="team-stat-card__label">{t('team.totalMembers')}</span>
      </article>
      <article className="team-stat-card">
        <span className="team-stat-card__icon"><ShieldCheck size={20} aria-hidden="true" /></span>
        <span className="team-stat-card__value">{roleCount}</span>
        <span className="team-stat-card__label">{t('team.totalRoles')}</span>
      </article>
      <button type="button" className="team-stat-card team-stat-card--action" onClick={onAddMember}>
        <span className="team-stat-card__icon"><Plus size={21} aria-hidden="true" /></span>
        <b>{t('team.addMember')}</b>
        <span className="team-stat-card__label">{t('team.members')}</span>
      </button>
      <button type="button" className="team-stat-card team-stat-card--action" onClick={onAddRole}>
        <span className="team-stat-card__icon"><Plus size={21} aria-hidden="true" /></span>
        <b>{t('team.addRole')}</b>
        <span className="team-stat-card__label">{t('team.roles')}</span>
      </button>
    </section>
  )
}
