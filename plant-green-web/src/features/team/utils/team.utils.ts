import { TeamServiceError } from '../services/team.service'
import { TEAM_PERMISSION_MODULES } from '../data/team.permissions'
import type {
  Farm,
  MemberStatus,
  PermissionKey,
  TeamMember,
  TeamRole,
} from '../types/team.types'

export interface MemberFilters {
  status: MemberStatus
  search: string
  roleId: string
  farmId: string
}

export type StatusCounts = Record<MemberStatus, number>

export function getStatusCounts(members: TeamMember[]): StatusCounts {
  return members.reduce<StatusCounts>((counts, member) => {
    counts[member.status] += 1
    return counts
  }, { active: 0, pending: 0, inactive: 0 })
}

export function filterTeamMembers(members: TeamMember[], filters: MemberFilters): TeamMember[] {
  const query = filters.search.trim().toLocaleLowerCase()
  return members.filter((member) => {
    const matchesSearch = !query
      || member.name.toLocaleLowerCase().includes(query)
      || member.email.toLocaleLowerCase().includes(query)
    const matchesFarm = !filters.farmId
      || member.farmAccess.mode === 'all'
      || member.farmAccess.farmIds.includes(filters.farmId)
    return member.status === filters.status
      && matchesSearch
      && (!filters.roleId || member.roleId === filters.roleId)
      && matchesFarm
  })
}

export function summarizeRolePermissions(role: TeamRole) {
  return TEAM_PERMISSION_MODULES
    .map((module) => ({
      moduleKey: module.key,
      count: module.permissions.filter((permission) => role.permissions.includes(permission.key)).length,
    }))
    .filter((module) => module.count > 0)
}

export function getAssignedMemberCount(roleId: string, members: TeamMember[]): number {
  return members.filter((member) => member.roleId === roleId).length
}

export function getFarmName(farm: Farm | undefined, isRtl: boolean): string {
  return farm ? (isRtl ? farm.nameAr : farm.name) : ''
}

export function getRoleName(role: TeamRole, isRtl: boolean): string {
  return isRtl ? role.nameAr : role.name
}

export function getRoleDescription(role: TeamRole, isRtl: boolean): string {
  return isRtl ? role.descriptionAr : role.description
}

export function getTemplatePermissions(roles: TeamRole[], templateRoleIds: string[]): Set<PermissionKey> {
  return new Set(
    roles
      .filter((role) => templateRoleIds.includes(role.id) && !role.isOwner)
      .flatMap((role) => role.permissions),
  )
}

export function getEffectiveRolePermissions(
  roles: TeamRole[],
  templateRoleIds: string[],
  extraPermissions: PermissionKey[],
  excludedPermissions: PermissionKey[],
): PermissionKey[] {
  const inherited = getTemplatePermissions(roles, templateRoleIds)
  const excluded = new Set(excludedPermissions)
  return [...new Set([
    ...[...inherited].filter((permission) => !excluded.has(permission)),
    ...extraPermissions,
  ])]
}

export function getTeamErrorTranslationKey(error: unknown): string {
  if (!(error instanceof TeamServiceError)) return 'team.unexpectedError'

  const keys: Record<TeamServiceError['code'], string> = {
    INVALID_NAME: 'team.invalidName',
    INVALID_EMAIL: 'team.invalidEmail',
    DUPLICATE_EMAIL: 'team.duplicateEmail',
    INVALID_ROLE: 'team.roleRequired',
    INVALID_FARM_ACCESS: 'team.selectedFarmsRequired',
    ROLE_NAME_TAKEN: 'team.roleNameTaken',
    ROLE_IN_USE: 'team.roleInUse',
    OWNER_ROLE_PROTECTED: 'team.ownerLocked',
    MEMBER_NOT_FOUND: 'team.unexpectedError',
    ROLE_NOT_FOUND: 'team.unexpectedError',
    INVITATION_NOT_PENDING: 'team.invitationNotPending',
    SERVICE_UNAVAILABLE: 'team.unexpectedError',
  }
  return keys[error.code]
}
