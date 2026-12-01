export type MemberStatus = 'active' | 'pending' | 'inactive'
export type MemberAccessStatus = Exclude<MemberStatus, 'pending'>
export type FarmAccessMode = 'all' | 'selected'
export type TeamServiceErrorCode =
  | 'INVALID_NAME'
  | 'INVALID_EMAIL'
  | 'DUPLICATE_EMAIL'
  | 'INVALID_ROLE'
  | 'INVALID_FARM_ACCESS'
  | 'ROLE_NAME_TAKEN'
  | 'ROLE_IN_USE'
  | 'OWNER_ROLE_PROTECTED'
  | 'MEMBER_NOT_FOUND'
  | 'ROLE_NOT_FOUND'
  | 'INVITATION_NOT_PENDING'
  | 'SERVICE_UNAVAILABLE'

export type PermissionKey =
  | 'farms.view' | 'farms.edit' | 'farms.profile.edit' | 'farms.delete'
  | 'zones.view' | 'zones.edit'
  | 'soil.view' | 'soil.export' | 'soil.thresholds.edit'
  | 'devices.view' | 'irrigation.manual' | 'irrigation.schedule.edit' | 'irrigation.ai.approve'
  | 'ai.assistant' | 'ai.diagnosis' | 'planner.edit' | 'reports.view' | 'reports.export'
  | 'subs.view' | 'subs.manage' | 'payment.methods' | 'insurance.view' | 'insurance.apply'
  | 'store.browse' | 'store.checkout' | 'orders.view' | 'orders.cancel' | 'returns.request'
  | 'academy.view' | 'team.view' | 'team.invite' | 'team.member.edit' | 'team.member.deactivate'
  | 'roles.manage' | 'settings.view' | 'settings.edit'

export interface Farm {
  id: string
  name: string
  nameAr: string
}

export interface FarmAccess {
  mode: FarmAccessMode
  farmIds: string[]
}

export interface TeamMember {
  id: string
  name: string
  email: string
  phone: string
  roleId: string
  status: MemberStatus
  farmAccess: FarmAccess
  lastActiveAt: string | null
}

export interface TeamRole {
  id: string
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  isOwner: boolean
  isCustom: boolean
  permissions: PermissionKey[]
}

export interface PermissionDefinition {
  key: PermissionKey
  labelKey: string
  ownerOnly: boolean
}

export interface PermissionModule {
  key: string
  permissions: PermissionDefinition[]
}

export interface InviteMemberRequest {
  name: string
  email: string
  phone: string
  roleId: string
  farmAccess: FarmAccess
}

export interface RoleWriteRequest {
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  permissions: PermissionKey[]
}

export type CreateRoleRequest = RoleWriteRequest
export type UpdateRoleRequest = RoleWriteRequest
export type CloneRoleRequest = RoleWriteRequest
