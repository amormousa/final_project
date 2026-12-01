import { Copy, LockKeyhole, Pencil, ShieldCheck, Users, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TeamRole } from '../types/team.types'
import { getRoleName, getRoleDescription, summarizeRolePermissions } from '../utils/team.utils'

interface RoleCardProps {
  role: TeamRole
  memberCount: number
  isRtl: boolean
  onEdit: (role: TeamRole) => void
  onClone: (role: TeamRole) => void
  onDelete: (role: TeamRole) => void
}

export function RoleCard({ role, memberCount, isRtl, onEdit, onClone, onDelete }: RoleCardProps) {
  const { t } = useTranslation()
  const permissions = summarizeRolePermissions(role)
  const visiblePermissions = permissions.slice(0, 4)
  const moreCount = permissions.length - visiblePermissions.length

  return (
    <article className="team-role-card">
      <div className="team-role-card__top">
        <span className={`team-role-card__icon${role.isOwner ? ' team-role-card__icon--owner' : ''}`}>
          {role.isOwner ? <LockKeyhole size={18} aria-hidden="true" /> : <ShieldCheck size={19} aria-hidden="true" />}
        </span>
        <span className={`team-role-type${role.isCustom ? ' is-custom' : ''}`}>
          {role.isOwner ? t('team.locked') : t(role.isCustom ? 'team.custom' : 'team.defaults')}
        </span>
      </div>
      <h3>{getRoleName(role, isRtl)}</h3>
      <p className="team-role-card__description">{getRoleDescription(role, isRtl)}</p>
      <div className="team-permission-list">
        {visiblePermissions.map((permission) => (
          <span className="team-permission-chip" key={permission.moduleKey}>
            {t(`team.${permission.moduleKey}`)} ({permission.count})
          </span>
        ))}
        {moreCount > 0 && <span className="team-permission-chip team-permission-chip--more">+{moreCount} {t('team.more')}</span>}
      </div>
      <div className="team-role-card__footer">
        <span><Users size={15} aria-hidden="true" />{t('team.membersCount', { count: memberCount })}</span>
        {role.isOwner ? (
          <span className="team-locked-label"><LockKeyhole size={13} aria-hidden="true" />{t('team.ownerLocked')}</span>
        ) : (
          <div className="team-role-actions">
            <button type="button" aria-label={`${t('team.edit')} ${getRoleName(role, isRtl)}`} onClick={() => onEdit(role)}>
              <Pencil size={15} aria-hidden="true" />
            </button>
            <button type="button" aria-label={`${t('team.clone')} ${getRoleName(role, isRtl)}`} onClick={() => onClone(role)}>
              <Copy size={15} aria-hidden="true" />
            </button>
            <button type="button" aria-label={`${t('team.delete')} ${getRoleName(role, isRtl)}`} onClick={() => onDelete(role)}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
