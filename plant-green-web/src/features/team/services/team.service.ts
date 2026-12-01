import type {
  CloneRoleRequest,
  CreateRoleRequest,
  Farm,
  InviteMemberRequest,
  MemberAccessStatus,
  TeamMember,
  TeamRole,
  TeamServiceErrorCode,
  UpdateRoleRequest,
} from '../types/team.types'

export interface TeamService {
  getMembers(): Promise<TeamMember[]>
  getRoles(): Promise<TeamRole[]>
  getFarms(): Promise<Farm[]>
  inviteMember(request: InviteMemberRequest): Promise<TeamMember>
  updateMemberStatus(id: string, status: MemberAccessStatus): Promise<TeamMember>
  resendInvitation(id: string): Promise<void>
  createRole(request: CreateRoleRequest): Promise<TeamRole>
  updateRole(id: string, request: UpdateRoleRequest): Promise<TeamRole>
  cloneRole(id: string, request: CloneRoleRequest): Promise<TeamRole>
  deleteRole(id: string): Promise<void>
}

export class TeamServiceError extends Error {
  readonly code: TeamServiceErrorCode

  constructor(code: TeamServiceErrorCode) {
    super(code)
    this.name = 'TeamServiceError'
    this.code = code
  }
}
