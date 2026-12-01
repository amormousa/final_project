import { useTranslation } from 'react-i18next'
import type { MemberStatus } from '../types/team.types'
import type { StatusCounts } from '../utils/team.utils'

interface MemberStatusTabsProps {
  status: MemberStatus
  counts: StatusCounts
  onStatusChange: (status: MemberStatus) => void
}

const statuses: MemberStatus[] = ['active', 'pending', 'inactive']

export function MemberStatusTabs({ status, counts, onStatusChange }: MemberStatusTabsProps) {
  const { t } = useTranslation()
  return (
    <div className="team-count-grid" role="group" aria-label={t('team.memberStatuses')}>
      {statuses.map((item) => (
        <button
          type="button"
          className={`team-count-card team-count-card--${item}${status === item ? ' is-selected' : ''}`}
          key={item}
          onClick={() => onStatusChange(item)}
          aria-pressed={status === item}
        >
          <span className="team-count-card__label"><span className="team-count-card__dot" />{t(`team.${item}`)}</span>
          <strong>{counts[item]}</strong>
        </button>
      ))}
    </div>
  )
}
