import { useTranslation } from 'react-i18next'
import type { Farm, TeamMember, TeamRole } from '../types/team.types'
import { MemberRow } from './MemberRow'

interface MembersTableProps {
  members: TeamMember[]
  roles: TeamRole[]
  farms: Farm[]
  isRtl: boolean
  onDeactivate: (member: TeamMember) => void
  onActivate: (member: TeamMember) => void
  onResend: (member: TeamMember) => void
}

export function MembersTable({
  members,
  roles,
  farms,
  isRtl,
  onDeactivate,
  onActivate,
  onResend,
}: MembersTableProps) {
  const { t } = useTranslation()
  return (
    <div className="team-table-wrap">
      <table className="team-table">
        <thead>
          <tr>
            <th>{t('team.member')}</th>
            <th>{t('team.role')}</th>
            <th>{t('team.farmAccess')}</th>
            <th>{t('team.lastActive')}</th>
            <th><span className="team-visually-hidden">{t('team.actions')}</span></th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              role={roles.find((role) => role.id === member.roleId)}
              farms={farms}
              isRtl={isRtl}
              onDeactivate={onDeactivate}
              onActivate={onActivate}
              onResend={onResend}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
