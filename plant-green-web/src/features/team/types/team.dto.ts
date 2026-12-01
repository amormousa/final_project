import type {
  CreateRoleRequest,
  Farm,
  FarmAccess,
  InviteMemberRequest,
  MemberStatus,
  PermissionKey,
  RoleWriteRequest,
  TeamMember,
  TeamRole,
  UpdateRoleRequest,
} from './team.types'

export interface FarmDto {
  id: string
  name: string
  name_ar: string
}

export interface TeamMemberDto {
  id: string
  name: string
  email: string
  phone: string
  role_id: string
  status: MemberStatus
  farm_access_mode: FarmAccess['mode']
  farm_ids: string[]
  last_active_at: string | null
}

export interface TeamRoleDto {
  id: string
  name: string
  name_ar: string
  description: string
  description_ar: string
  is_owner: boolean
  is_custom: boolean
  permissions: PermissionKey[]
}

export interface InviteMemberRequestDto {
  name: string
  email: string
  phone: string
  role_id: string
  farm_access: {
    mode: FarmAccess['mode']
    farm_ids: string[]
  }
}

export interface RoleWriteRequestDto {
  name: string
  name_ar: string
  description: string
  description_ar: string
  permissions: PermissionKey[]
}

export function farmFromDto(dto: FarmDto): Farm {
  return { id: dto.id, name: dto.name, nameAr: dto.name_ar }
}

export function teamMemberFromDto(dto: TeamMemberDto): TeamMember {
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
    phone: dto.phone,
    roleId: dto.role_id,
    status: dto.status,
    farmAccess: { mode: dto.farm_access_mode, farmIds: [...dto.farm_ids] },
    lastActiveAt: dto.last_active_at,
  }
}

export function teamRoleFromDto(dto: TeamRoleDto): TeamRole {
  return {
    id: dto.id,
    name: dto.name,
    nameAr: dto.name_ar,
    description: dto.description,
    descriptionAr: dto.description_ar,
    isOwner: dto.is_owner,
    isCustom: dto.is_custom,
    permissions: [...dto.permissions],
  }
}

export function inviteMemberToDto(request: InviteMemberRequest): InviteMemberRequestDto {
  return {
    name: request.name,
    email: request.email,
    phone: request.phone,
    role_id: request.roleId,
    farm_access: {
      mode: request.farmAccess.mode,
      farm_ids: [...request.farmAccess.farmIds],
    },
  }
}

export function createRoleToDto(request: CreateRoleRequest): RoleWriteRequestDto {
  return roleWriteToDto(request)
}

export function updateRoleToDto(request: UpdateRoleRequest): RoleWriteRequestDto {
  return roleWriteToDto(request)
}

function roleWriteToDto(request: RoleWriteRequest): RoleWriteRequestDto {
  return {
    name: request.name,
    name_ar: request.nameAr,
    description: request.description,
    description_ar: request.descriptionAr,
    permissions: [...request.permissions],
  }
}
