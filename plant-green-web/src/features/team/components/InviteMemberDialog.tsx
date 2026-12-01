import { useState, type FormEvent } from 'react'
import { ChevronDown, CircleHelp, Mail, Plus, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Farm, InviteMemberRequest, TeamRole } from '../types/team.types'
import { getFarmName, getRoleName, getTeamErrorTranslationKey } from '../utils/team.utils'
import { TeamDialog } from './TeamDialog'

interface InviteMemberDialogProps {
  open: boolean
  roles: TeamRole[]
  farms: Farm[]
  isRtl: boolean
  onClose: () => void
  onCreateRole: () => void
  onInvite: (request: InviteMemberRequest) => Promise<void>
}

export function InviteMemberDialog({
  open,
  roles,
  farms,
  isRtl,
  onClose,
  onCreateRole,
  onInvite,
}: InviteMemberDialogProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [roleId, setRoleId] = useState('')
  const [farmMode, setFarmMode] = useState<'all' | 'selected'>('all')
  const [farmIds, setFarmIds] = useState<string[]>([])
  const [errorKey, setErrorKey] = useState('')
  const [saving, setSaving] = useState(false)

  const selectedRoleId = roleId || roles[0]?.id || ''

  const reset = () => {
    setName('')
    setEmail('')
    setPhone('')
    setRoleId('')
    setFarmMode('all')
    setFarmIds([])
    setErrorKey('')
  }

  const close = () => {
    reset()
    onClose()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setErrorKey('')
    try {
      await onInvite({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        roleId: selectedRoleId,
        farmAccess: { mode: farmMode, farmIds: farmMode === 'all' ? [] : farmIds },
      })
      reset()
    } catch (error) {
      setErrorKey(getTeamErrorTranslationKey(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <TeamDialog
      open={open}
      title={t('team.inviteTitle')}
      subtitle={t('team.inviteSubtitle')}
      onClose={close}
      className="team-dialog--invite"
    >
      <form className="team-dialog__body" onSubmit={handleSubmit}>
        <label className="team-field">
          <span>{t('team.name')} <b>*</b></span>
          <input required value={name} onChange={(event) => setName(event.target.value)} placeholder={t('team.namePlaceholder')} autoFocus />
        </label>
        <label className="team-field">
          <span>{t('team.email')} <b>*</b></span>
          <span className="team-input-with-icon">
            <Mail size={17} aria-hidden="true" />
            <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" />
          </span>
        </label>
        <label className="team-field">
          <span>{t('team.phone')}</span>
          <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+20" />
        </label>
        <div className="team-field">
          <div className="team-field__label-row">
            <label htmlFor="team-invite-role">{t('team.assignRole')} <b>*</b></label>
            <button type="button" className="team-text-button" onClick={onCreateRole}>
              <Plus size={14} aria-hidden="true" />{t('team.createRoleShortcut')}
            </button>
          </div>
          <span className="team-select team-select--wide">
            <select id="team-invite-role" value={selectedRoleId} onChange={(event) => setRoleId(event.target.value)} required>
              <option value="" disabled>{t('team.chooseRole')}</option>
              {roles.map((role) => <option value={role.id} key={role.id}>{getRoleName(role, isRtl)}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </span>
        </div>
        <fieldset className="team-field team-farm-picker">
          <legend>{t('team.farmScope')}</legend>
          <div className="team-radio-row">
            <label><input type="radio" name="farm-mode" checked={farmMode === 'all'} onChange={() => setFarmMode('all')} />{t('team.allFarms')}</label>
            <label><input type="radio" name="farm-mode" checked={farmMode === 'selected'} onChange={() => setFarmMode('selected')} />{t('team.selectedFarms')}</label>
          </div>
          {farmMode === 'selected' && (
            <div className="team-farm-options">
              {farms.map((farm) => (
                <label key={farm.id}>
                  <input
                    type="checkbox"
                    checked={farmIds.includes(farm.id)}
                    onChange={(event) => setFarmIds((current) => event.target.checked
                      ? [...current, farm.id]
                      : current.filter((id) => id !== farm.id))}
                  />
                  {getFarmName(farm, isRtl)}
                </label>
              ))}
            </div>
          )}
        </fieldset>
        <div className="team-invite-note">
          <span><CircleHelp size={17} aria-hidden="true" /></span>
          <div><b>{t('team.invitationInfoTitle')}</b><p>{t('team.invitationInfo')}</p></div>
        </div>
        {errorKey && <p className="team-form-error" role="alert">{t(errorKey)}</p>}
        <footer className="team-dialog__footer">
          <button type="button" className="team-button team-button--secondary" onClick={close}>{t('team.cancel')}</button>
          <button type="submit" className="team-button team-button--primary" disabled={saving}>
            <UserPlus size={17} aria-hidden="true" />{saving ? t('team.sending') : t('team.sendInvite')}
          </button>
        </footer>
      </form>
    </TeamDialog>
  )
}
