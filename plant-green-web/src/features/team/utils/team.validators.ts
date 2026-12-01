import { ASSIGNABLE_PERMISSION_KEYS } from '../data/team.permissions'
import type {
  Farm,
  InviteMemberRequest,
  TeamMember,
  TeamRole,
  TeamServiceErrorCode,
  PermissionKey,
  RoleWriteRequest,
} from '../types/team.types'

export function validateInviteMember(
  request: InviteMemberRequest,
  members: TeamMember[],
  roles: TeamRole[],
  farms: Farm[],
): TeamServiceErrorCode | null {
  if (!request.name.trim()) return 'INVALID_NAME'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.email.trim())) return 'INVALID_EMAIL'
  if (members.some((member) => member.email.trim().toLowerCase() === request.email.trim().toLowerCase())) {
    return 'DUPLICATE_EMAIL'
  }
  const role = roles.find((item) => item.id === request.roleId)
  if (!role || role.isOwner) return 'INVALID_ROLE'
  if (request.farmAccess.mode === 'selected') {
    const selectedFarms = new Set(farms.map((farm) => farm.id))
    if (!request.farmAccess.farmIds.length || request.farmAccess.farmIds.some((id) => !selectedFarms.has(id))) {
      return 'INVALID_FARM_ACCESS'
    }
  }
  return null
}

export function validateRoleRequest(
  request: RoleWriteRequest,
  roles: TeamRole[],
  editingRoleId?: string,
): TeamServiceErrorCode | null {
  if (!request.name.trim()) return 'INVALID_NAME'
  const normalizedName = request.name.trim().toLowerCase()
  if (roles.some((role) => role.id !== editingRoleId && role.name.trim().toLowerCase() === normalizedName)) {
    return 'ROLE_NAME_TAKEN'
  }
  return null
}

export function filterAssignablePermissions(permissions: string[]) {
  const allowed = new Set<string>(ASSIGNABLE_PERMISSION_KEYS)
  return [...new Set(permissions.filter((permission): permission is PermissionKey => allowed.has(permission)))]
}
