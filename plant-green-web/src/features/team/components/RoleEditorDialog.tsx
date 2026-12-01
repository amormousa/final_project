import { useMemo, useState, type FormEvent } from 'react'
import { ChevronDown, LockKeyhole, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { TEAM_PERMISSION_MODULES } from '../data/team.permissions'
import type { PermissionKey, RoleWriteRequest, TeamRole } from '../types/team.types'
import { getEffectiveRolePermissions, getRoleName, getTeamErrorTranslationKey } from '../utils/team.utils'
import { TeamDialog } from './TeamDialog'
import { PermissionGroups } from './PermissionGroups'

export type RoleEditorMode = 'create' | 'edit' | 'clone'

interface RoleEditorDialogProps {
  mode: RoleEditorMode
  role: TeamRole | null
  roles: TeamRole[]
  isRtl: boolean
  onClose: () => void
  onSave: (request: RoleWriteRequest) => Promise<void>
}

export function RoleEditorDialog({ mode, role, roles, isRtl, onClose, onSave }: RoleEditorDialogProps) {
  const { t } = useTranslation()
  const [name, setName] = useState(role?.name ?? '')
  const [nameAr, setNameAr] = useState(role?.nameAr ?? '')
  const [description, setDescription] = useState(role?.description ?? '')
  const [descriptionAr, setDescriptionAr] = useState(role?.descriptionAr ?? '')
  const [templateRoleIds, setTemplateRoleIds] = useState<string[]>([])
  const [extraPermissions, setExtraPermissions] = useState<PermissionKey[]>(role?.permissions ?? [])
  const [excludedPermissions, setExcludedPermissions] = useState<PermissionKey[]>([])
  const [errorKey, setErrorKey] = useState('')
  const [saving, setSaving] = useState(false)

  const inheritedPermissions = useMemo(
    () => getEffectiveRolePermissions(roles, templateRoleIds, [], []),
    [roles, templateRoleIds],
  )
  const selectedPermissions = useMemo(() => new Set(
    getEffectiveRolePermissions(roles, templateRoleIds, extraPermissions, excludedPermissions),
  ), [excludedPermissions, extraPermissions, roles, templateRoleIds])

  const toggleTemplate = (id: string, checked: boolean) => {
    const nextIds = checked
      ? [...templateRoleIds, id]
      : templateRoleIds.filter((templateId) => templateId !== id)
    const nextInherited = new Set(getEffectiveRolePermissions(roles, nextIds, [], []))
    setTemplateRoleIds(nextIds)
    setExcludedPermissions((current) => current.filter((permission) => nextInherited.has(permission)))
  }

  const togglePermission = (permission: PermissionKey) => {
    const inherited = inheritedPermissions.includes(permission)
    if (selectedPermissions.has(permission)) {
      setExtraPermissions((current) => current.filter((item) => item !== permission))
      if (inherited) setExcludedPermissions((current) => current.includes(permission) ? current : [...current, permission])
    } else if (inherited) {
      setExcludedPermissions((current) => current.filter((item) => item !== permission))
    } else {
      setExtraPermissions((current) => current.includes(permission) ? current : [...current, permission])
    }
  }

  const toggleModule = (permissions: PermissionKey[], checked: boolean) => {
    permissions.forEach((permission) => {
      const isSelected = selectedPermissions.has(permission)
      if (checked !== isSelected) togglePermission(permission)
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setErrorKey('')
    try {
      await onSave({
        name: name.trim(),
        nameAr: nameAr.trim() || name.trim(),
        description: description.trim(),
        descriptionAr: descriptionAr.trim() || description.trim(),
        permissions: [...selectedPermissions],
      })
    } catch (error) {
      setErrorKey(getTeamErrorTranslationKey(error))
    } finally {
      setSaving(false)
    }
  }

  const dialogTitle = mode === 'edit' ? t('team.editRoleTitle') : t('team.roleTitle')
  const templateRoles = roles.filter((item) => !item.isOwner && item.id !== role?.id)

  return (
    <TeamDialog open title={dialogTitle} onClose={onClose} className="team-dialog--role">
      <form className="team-dialog__body" onSubmit={handleSubmit}>
        <label className="team-field">
          <span>{t('team.roleName')} <b>*</b></span>
          <input required value={name} onChange={(event) => setName(event.target.value)} autoFocus />
        </label>
        {isRtl && (
          <label className="team-field">
            <span>{t('team.roleNameArabic')}</span>
            <input value={nameAr} onChange={(event) => setNameAr(event.target.value)} dir="rtl" />
          </label>
        )}
        <label className="team-field">
          <span>{t('team.description')}</span>
          <textarea rows={2} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        {isRtl && (
          <label className="team-field">
            <span>{t('team.roleDescriptionArabic')}</span>
            <textarea rows={2} value={descriptionAr} onChange={(event) => setDescriptionAr(event.target.value)} dir="rtl" />
          </label>
        )}
        <div className="team-field">
          <span>{t('team.startFrom')}</span>
          <span className="team-select team-select--wide">
            <select value="" onChange={(event) => {
              if (event.target.value) toggleTemplate(event.target.value, true)
            }}>
              <option value="">{t('team.scratch')}</option>
              {templateRoles.filter((item) => !templateRoleIds.includes(item.id)).map((item) => (
                <option key={item.id} value={item.id}>{getRoleName(item, isRtl)}</option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
          {templateRoleIds.length > 0 && (
            <div className="team-template-chips">
              {templateRoleIds.map((id) => {
                const template = roles.find((item) => item.id === id)
                return template ? (
                  <button type="button" key={id} onClick={() => toggleTemplate(id, false)}>
                    {getRoleName(template, isRtl)}<X size={13} aria-hidden="true" />
                  </button>
                ) : null
              })}
            </div>
          )}
        </div>
        <div className="team-permission-heading">
          <div><h3>{t('team.permissions')}</h3><span>{t('team.permissionCount', { count: selectedPermissions.size })}</span></div>
          <p><LockKeyhole size={14} aria-hidden="true" />{t('team.ownerOnly')}</p>
        </div>
        <PermissionGroups
          modules={TEAM_PERMISSION_MODULES}
          selectedPermissions={selectedPermissions}
          onTogglePermission={togglePermission}
          onToggleModule={toggleModule}
        />
        {errorKey && <p className="team-form-error" role="alert">{t(errorKey)}</p>}
        <footer className="team-dialog__footer">
          <button type="button" className="team-button team-button--secondary" onClick={onClose}>{t('team.cancel')}</button>
          <button type="submit" className="team-button team-button--primary" disabled={saving}>
            {saving ? t('team.saving') : t('team.saveRole')}
          </button>
        </footer>
      </form>
    </TeamDialog>
  )
}
