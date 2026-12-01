import { ChevronDown, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Farm, TeamRole } from '../types/team.types'
import { getRoleName } from '../utils/team.utils'

interface MemberToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  roleId: string
  onRoleChange: (value: string) => void
  farmId: string
  onFarmChange: (value: string) => void
  roles: TeamRole[]
  farms: Farm[]
  isRtl: boolean
}

export function MemberToolbar({
  search,
  onSearchChange,
  roleId,
  onRoleChange,
  farmId,
  onFarmChange,
  roles,
  farms,
  isRtl,
}: MemberToolbarProps) {
  const { t } = useTranslation()
  return (
    <div className="team-toolbar">
      <label className="team-search">
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t('team.search')}
          aria-label={t('team.search')}
        />
      </label>
      <label className="team-select">
        <span className="team-visually-hidden">{t('team.filterRole')}</span>
        <select value={roleId} onChange={(event) => onRoleChange(event.target.value)}>
          <option value="">{t('team.filterRole')}</option>
          {roles.map((role) => <option key={role.id} value={role.id}>{getRoleName(role, isRtl)}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </label>
      <label className="team-select">
        <span className="team-visually-hidden">{t('team.filterFarm')}</span>
        <select value={farmId} onChange={(event) => onFarmChange(event.target.value)}>
          <option value="">{t('team.filterFarm')}</option>
          {farms.map((farm) => <option key={farm.id} value={farm.id}>{isRtl ? farm.nameAr : farm.name}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </label>
    </div>
  )
}
