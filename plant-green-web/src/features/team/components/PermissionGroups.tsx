import { ChevronDown, LockKeyhole } from 'lucide-react'
import { useEffect, useRef, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { PermissionDefinition, PermissionKey, PermissionModule } from '../types/team.types'

interface PermissionGroupsProps {
  modules: PermissionModule[]
  selectedPermissions: Set<PermissionKey>
  onTogglePermission: (permission: PermissionKey) => void
  onToggleModule: (permissions: PermissionKey[], checked: boolean) => void
}

export function PermissionGroups({
  modules,
  selectedPermissions,
  onTogglePermission,
  onToggleModule,
}: PermissionGroupsProps) {
  const { t } = useTranslation()
  return (
    <div className="team-permission-groups">
      {modules.map((module) => {
        const assignable = module.permissions.filter((permission) => !permission.ownerOnly)
        const selectedCount = assignable.filter((permission) => selectedPermissions.has(permission.key)).length
        const allSelected = assignable.length > 0 && selectedCount === assignable.length
        const partiallySelected = selectedCount > 0 && !allSelected
        return (
          <details className="team-permission-group" key={module.key}>
            <summary>
              <span>{t(`team.${module.key}`)}</span>
              <span className="team-permission-group__summary-controls">
                <ModuleSelectAll
                  checked={allSelected}
                  indeterminate={partiallySelected}
                  aria-label={t('team.selectModulePermissions', { module: t(`team.${module.key}`) })}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(checked) => onToggleModule(assignable.map((permission) => permission.key), checked)}
                />
                <ChevronDown size={16} aria-hidden="true" />
              </span>
            </summary>
            <div className="team-permission-group__items">
              {module.permissions.map((permission) => (
                <PermissionRow
                  key={permission.key}
                  permission={permission}
                  checked={selectedPermissions.has(permission.key)}
                  onToggle={onTogglePermission}
                />
              ))}
            </div>
          </details>
        )
      })}
    </div>
  )
}

interface ModuleSelectAllProps {
  checked: boolean
  indeterminate: boolean
  'aria-label': string
  onClick: (event: MouseEvent<HTMLInputElement>) => void
  onChange: (checked: boolean) => void
}

function ModuleSelectAll({ checked, indeterminate, onChange, ...props }: ModuleSelectAllProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <input
      {...props}
      ref={inputRef}
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
  )
}

interface PermissionRowProps {
  permission: PermissionDefinition
  checked: boolean
  onToggle: (permission: PermissionKey) => void
}

function PermissionRow({ permission, checked, onToggle }: PermissionRowProps) {
  const { t } = useTranslation()
  return (
    <label className={permission.ownerOnly ? 'is-owner-only' : undefined}>
      <input
        type="checkbox"
        checked={permission.ownerOnly ? false : checked}
        disabled={permission.ownerOnly}
        onChange={() => onToggle(permission.key)}
      />
      <span>{t(`team.${permission.labelKey}`)}</span>
      {permission.ownerOnly
        ? <LockKeyhole size={13} aria-label={t('team.ownerOnly')} />
        : <small>{permission.key}</small>}
    </label>
  )
}
