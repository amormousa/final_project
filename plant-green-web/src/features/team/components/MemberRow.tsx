import { Leaf, LockKeyhole } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Farm, TeamMember, TeamRole } from '../types/team.types'
import { getFarmName, getRoleName } from '../utils/team.utils'

interface MemberRowProps {
  member: TeamMember
  role?: TeamRole
  farms: Farm[]
  isRtl: boolean
  onDeactivate: (member: TeamMember) => void
  onActivate: (member: TeamMember) => void
  onResend: (member: TeamMember) => void
}

export function MemberRow({ member, role, farms, isRtl, onDeactivate, onActivate, onResend }: MemberRowProps) {
  const { t } = useTranslation()
  const farmLabel = member.farmAccess.mode === 'all'
    ? t('team.allFarms')
    : member.farmAccess.farmIds.map((id) => getFarmName(farms.find((farm) => farm.id === id), isRtl)).filter(Boolean).join(', ')
  const lastActive = member.lastActiveAt
    ? new Intl.DateTimeFormat(isRtl ? 'ar' : 'en', { dateStyle: 'medium' }).format(new Date(member.lastActiveAt))
    : t('team.never')

  return (
    <tr>
      <td>
        <div className="team-member">
          <span className="team-avatar">{member.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
          <span><b>{member.name}</b><small>{member.email}</small></span>
        </div>
      </td>
      <td>
        {role && <span className={`team-role-chip${role.isOwner ? ' team-role-chip--owner' : ''}`}>{getRoleName(role, isRtl)}</span>}
      </td>
      <td><span className="team-farm-label"><Leaf size={14} aria-hidden="true" />{farmLabel || t('team.chooseFarms')}</span></td>
      <td>{lastActive}</td>
      <td>
        {role?.isOwner ? (
          <span className="team-locked-label"><LockKeyhole size={14} aria-hidden="true" />{t('team.ownerLocked')}</span>
        ) : member.status === 'pending' ? (
          <button type="button" className="team-row-action" onClick={() => onResend(member)}>{t('team.resend')}</button>
        ) : (
          <button
            type="button"
            className="team-row-action"
            onClick={() => member.status === 'active' ? onDeactivate(member) : onActivate(member)}
          >
            {t(member.status === 'active' ? 'team.deactivate' : 'team.activate')}
          </button>
        )}
      </td>
    </tr>
  )
}
