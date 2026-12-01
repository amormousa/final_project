import { UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MemberEmptyState } from './MemberEmptyState'
import { MemberStatusTabs } from './MemberStatusTabs'
import { MemberToolbar } from './MemberToolbar'
import { MembersTable } from './MembersTable'
import type { Farm, MemberAccessStatus, TeamMember, TeamRole } from '../types/team.types'
import { useTeamFilters } from '../hooks/useTeamFilters'

interface TeamMembersPanelProps {
  members: TeamMember[]
  roles: TeamRole[]
  farms: Farm[]
  isRtl: boolean
  onInvite: () => void
  onMemberStatus: (member: TeamMember, status: MemberAccessStatus) => void
  onResend: (member: TeamMember) => void
}

export function TeamMembersPanel({ members, roles, farms, isRtl, onInvite, onMemberStatus, onResend }: TeamMembersPanelProps) {
  const { t } = useTranslation()
  const filters = useTeamFilters(members)

  return (
    <section className="team-panel" aria-labelledby="team-members-title">
      <div className="team-section-heading">
        <div>
          <h2 id="team-members-title">{t('team.members')}</h2>
          <p>{t('team.membersDescription')}</p>
        </div>
        <button type="button" className="team-button team-button--secondary" onClick={onInvite}>
          <UserPlus size={17} aria-hidden="true" />{t('team.addMember')}
        </button>
      </div>
      <MemberStatusTabs status={filters.status} counts={filters.statusCounts} onStatusChange={filters.setStatus} />
      <MemberToolbar
        search={filters.search}
        onSearchChange={filters.setSearch}
        roleId={filters.roleId}
        onRoleChange={filters.setRoleId}
        farmId={filters.farmId}
        onFarmChange={filters.setFarmId}
        roles={roles}
        farms={farms}
        isRtl={isRtl}
      />
      {filters.filteredMembers.length > 0 ? (
        <MembersTable
          members={filters.filteredMembers}
          roles={roles}
          farms={farms}
          isRtl={isRtl}
          onDeactivate={(member) => onMemberStatus(member, 'inactive')}
          onActivate={(member) => onMemberStatus(member, 'active')}
          onResend={onResend}
        />
      ) : (
        <MemberEmptyState onInvite={onInvite} />
      )}
    </section>
  )
}
