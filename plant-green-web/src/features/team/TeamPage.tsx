import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorState } from '../../components/feedback/ErrorState'
import { Skeleton } from '../../components/feedback/Skeleton'
import { InviteMemberDialog } from './components/InviteMemberDialog'
import { RoleEditorDialog, type RoleEditorMode } from './components/RoleEditorDialog'
import { RolesSection } from './components/RolesSection'
import { TeamMembersPanel } from './components/TeamMembersPanel'
import { TeamNotification, type TeamNotice } from './components/TeamNotification'
import { TeamOnboarding } from './components/TeamOnboarding'
import { TeamPageHeader } from './components/TeamPageHeader'
import { TeamStats } from './components/TeamStats'
import { useTeamMembers } from './hooks/useTeamMembers'
import { useTeamRoles } from './hooks/useTeamRoles'
import type { InviteMemberRequest, RoleWriteRequest, TeamMember, TeamRole } from './types/team.types'
import { getTeamErrorTranslationKey } from './utils/team.utils'
import './styles/team-layout.css'
import './styles/team-members.css'
import './styles/team-roles.css'
import './styles/team-notifications.css'
import './styles/team-dialogs.css'
import './styles/team-permissions.css'
import './styles/team-responsive.css'

type PageDialog =
  | { type: 'invite' }
  | {
    type: 'role'
    mode: RoleEditorMode
    role: TeamRole | null
    sourceRoleId?: string
    returnToInvite: boolean
  }

function TeamPage() {
  const { t, i18n } = useTranslation()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const members = useTeamMembers()
  const roleState = useTeamRoles()
  const [dialog, setDialog] = useState<PageDialog | null>(null)
  const [notice, setNotice] = useState<TeamNotice | null>(null)

  const openRoleEditor = (role: TeamRole | null, mode: RoleEditorMode, sourceRoleId?: string, returnToInvite = false) => {
    setDialog({ type: 'role', mode, role, sourceRoleId, returnToInvite })
  }

  const handleInvite = async (request: InviteMemberRequest) => {
    await members.inviteMember(request)
    setDialog(null)
    setNotice({ type: 'success', message: t('team.inviteSent') })
  }

  const handleMemberStatus = async (member: TeamMember, status: 'active' | 'inactive') => {
    try {
      await members.updateMemberStatus(member.id, status)
      setNotice({
        type: 'success',
        message: t('team.memberStatusUpdated', { name: member.name, status: t(`team.${status}`) }),
      })
    } catch (error) {
      setNotice({ type: 'error', message: t(getTeamErrorTranslationKey(error)) })
    }
  }

  const handleResend = async (member: TeamMember) => {
    try {
      await members.resendInvitation(member.id)
      setNotice({ type: 'success', message: t('team.resendSent', { name: member.name }) })
    } catch (error) {
      setNotice({ type: 'error', message: t(getTeamErrorTranslationKey(error)) })
    }
  }

  const handleRoleSave = async (state: Extract<PageDialog, { type: 'role' }>, request: RoleWriteRequest) => {
    if (state.mode === 'edit' && state.role) {
      await roleState.updateRole(state.role.id, request)
    } else if (state.mode === 'clone') {
      if (!state.sourceRoleId) throw new Error('A source role is required to clone a role.')
      await roleState.cloneRole(state.sourceRoleId, request)
    } else {
      await roleState.createRole(request)
    }
    setNotice({ type: 'success', message: t('team.roleSaved') })
    setDialog(state.returnToInvite ? { type: 'invite' } : null)
  }

  const handleRoleDelete = async (role: TeamRole) => {
    try {
      await roleState.deleteRole(role.id)
      setNotice({ type: 'success', message: t('team.roleDeleted') })
    } catch (error) {
      setNotice({ type: 'error', message: t(getTeamErrorTranslationKey(error)) })
    }
  }

  const retry = () => {
    members.retry()
    roleState.retry()
  }

  const loadError = members.error ?? roleState.error
  if (loadError) return <ErrorState message={t('team.loadFailed')} onRetry={retry} />
  if (members.loading || roleState.loading) {
    return (
      <div className="team-page" dir={isRtl ? 'rtl' : 'ltr'}>
        <TeamPageHeader />
        <div className="team-loading" role="status" aria-busy="true">
          {[0, 1, 2, 3].map((item) => <Skeleton height="120px" borderRadius="12px" key={item} />)}
          <span className="team-visually-hidden">{t('common.loading')}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="team-page" dir={isRtl ? 'rtl' : 'ltr'}>
      <TeamPageHeader />
      {members.members.length === 0 && (
        <TeamOnboarding onInvite={() => setDialog({ type: 'invite' })} />
      )}
      <TeamStats
        memberCount={members.members.length}
        roleCount={roleState.roles.length}
        onAddMember={() => setDialog({ type: 'invite' })}
        onAddRole={() => openRoleEditor(null, 'create')}
      />

      <TeamMembersPanel
        members={members.members}
        roles={roleState.roles}
        farms={members.farms}
        isRtl={isRtl}
        onInvite={() => setDialog({ type: 'invite' })}
        onMemberStatus={(member, status) => { void handleMemberStatus(member, status) }}
        onResend={(member) => { void handleResend(member) }}
      />

      <RolesSection
        roles={roleState.roles}
        members={members.members}
        isRtl={isRtl}
        onCreate={() => openRoleEditor(null, 'create')}
        onEdit={(role) => openRoleEditor(role, 'edit')}
        onClone={(role) => openRoleEditor({
          ...role,
          id: '',
          name: `${role.name} ${t('team.copySuffix')}`,
          nameAr: `${role.nameAr} (${t('team.copySuffix')})`,
          isCustom: true,
        }, 'clone', role.id)}
        onDelete={(role) => { void handleRoleDelete(role) }}
      />

      <TeamNotification notice={notice} onDismiss={() => setNotice(null)} />
      <InviteMemberDialog
        open={dialog?.type === 'invite'}
        roles={roleState.roles.filter((role) => !role.isOwner)}
        farms={members.farms}
        isRtl={isRtl}
        onClose={() => setDialog(null)}
        onCreateRole={() => openRoleEditor(null, 'create', undefined, true)}
        onInvite={handleInvite}
      />
      {dialog?.type === 'role' && (
        <RoleEditorDialog
          key={`${dialog.mode}:${dialog.role?.id ?? dialog.sourceRoleId ?? 'new'}`}
          mode={dialog.mode}
          role={dialog.role}
          roles={roleState.roles}
          isRtl={isRtl}
          onClose={() => setDialog(dialog.returnToInvite ? { type: 'invite' } : null)}
          onSave={(request) => handleRoleSave(dialog, request)}
        />
      )}
    </div>
  )
}

export default TeamPage
