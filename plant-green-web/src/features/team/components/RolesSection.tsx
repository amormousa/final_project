import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TeamMember, TeamRole } from '../types/team.types'
import { getAssignedMemberCount } from '../utils/team.utils'
import { RoleCard } from './RoleCard'

interface RolesSectionProps {
  roles: TeamRole[]
  members: TeamMember[]
  isRtl: boolean
  onCreate: () => void
  onEdit: (role: TeamRole) => void
  onClone: (role: TeamRole) => void
  onDelete: (role: TeamRole) => void
}

export function RolesSection({ roles, members, isRtl, onCreate, onEdit, onClone, onDelete }: RolesSectionProps) {
  const { t } = useTranslation()
  return (
    <section className="team-roles-section" aria-labelledby="team-roles-title">
      <div className="team-section-heading">
        <div>
          <h2 id="team-roles-title">{t('team.roles')}</h2>
          <p>{t('team.rolesDescription')}</p>
        </div>
        <button type="button" className="team-button team-button--secondary" onClick={onCreate}>
          <Plus size={17} aria-hidden="true" />{t('team.addRole')}
        </button>
      </div>
      <div className="team-role-grid">
        {roles.map((role) => (
          <RoleCard
            key={role.id}
            role={role}
            memberCount={getAssignedMemberCount(role.id, members)}
            isRtl={isRtl}
            onEdit={onEdit}
            onClone={onClone}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  )
}
