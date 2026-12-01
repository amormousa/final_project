import { UserPlus, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface MemberEmptyStateProps {
  onInvite: () => void
}

export function MemberEmptyState({ onInvite }: MemberEmptyStateProps) {
  const { t } = useTranslation()
  return (
    <div className="team-empty">
      <span className="team-empty__icon"><Users size={23} aria-hidden="true" /></span>
      <h3>{t('team.noMembers')}</h3>
      <p>{t('team.noMembersDescription')}</p>
      <button type="button" className="team-button team-button--primary" onClick={onInvite}>
        <UserPlus size={17} aria-hidden="true" />{t('team.addMember')}
      </button>
    </div>
  )
}
