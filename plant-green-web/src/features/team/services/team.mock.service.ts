import { MOCK_FARMS, MOCK_TEAM_MEMBERS, MOCK_TEAM_ROLES } from '../data/team.mock'
import type {
  CloneRoleRequest,
  CreateRoleRequest,
  Farm,
  InviteMemberRequest,
  MemberAccessStatus,
  RoleWriteRequest,
  TeamMember,
  TeamRole,
  UpdateRoleRequest,
} from '../types/team.types'
import { filterAssignablePermissions, validateInviteMember, validateRoleRequest } from '../utils/team.validators'
import { TeamServiceError, type TeamService } from './team.service'

const cloneMember = (member: TeamMember): TeamMember => ({
  ...member,
  farmAccess: { ...member.farmAccess, farmIds: [...member.farmAccess.farmIds] },
})

const cloneRole = (role: TeamRole): TeamRole => ({ ...role, permissions: [...role.permissions] })
const cloneFarm = (farm: Farm): Farm => ({ ...farm })

export class MockTeamService implements TeamService {
  private members: TeamMember[] = MOCK_TEAM_MEMBERS.map(cloneMember)
  private roles: TeamRole[] = MOCK_TEAM_ROLES.map(cloneRole)
  private readonly farms = MOCK_FARMS.map(cloneFarm)
  private readonly resendCounts = new Map<string, number>()
  private nextMemberId = this.members.length + 1
  private nextRoleId = 1

  async getMembers(): Promise<TeamMember[]> {
    await this.delay()
    return this.members.map(cloneMember)
  }

  async getRoles(): Promise<TeamRole[]> {
    await this.delay()
    return this.roles.map(cloneRole)
  }

  async getFarms(): Promise<Farm[]> {
    await this.delay()
    return this.farms.map(cloneFarm)
  }

  async inviteMember(request: InviteMemberRequest): Promise<TeamMember> {
    await this.delay()
    const errorCode = validateInviteMember(request, this.members, this.roles, this.farms)
    if (errorCode) throw new TeamServiceError(errorCode)

    const member: TeamMember = {
      ...request,
      id: `m${this.nextMemberId++}`,
      name: request.name.trim(),
      email: request.email.trim(),
      status: 'pending',
      farmAccess: {
        mode: request.farmAccess.mode,
        farmIds: request.farmAccess.mode === 'all' ? [] : [...request.farmAccess.farmIds],
      },
      lastActiveAt: null,
    }
    this.members = [member, ...this.members]
    return cloneMember(member)
  }

  async updateMemberStatus(id: string, status: MemberAccessStatus): Promise<TeamMember> {
    await this.delay()
    const member = this.members.find((item) => item.id === id)
    if (!member) throw new TeamServiceError('MEMBER_NOT_FOUND')
    if (this.roles.some((role) => role.id === member.roleId && role.isOwner)) {
      throw new TeamServiceError('OWNER_ROLE_PROTECTED')
    }

    const updated = { ...member, status }
    this.members = this.members.map((item) => item.id === id ? updated : item)
    return cloneMember(updated)
  }

  async resendInvitation(id: string): Promise<void> {
    await this.delay()
    const member = this.members.find((item) => item.id === id)
    if (!member) throw new TeamServiceError('MEMBER_NOT_FOUND')
    if (member.status !== 'pending') throw new TeamServiceError('INVITATION_NOT_PENDING')
    this.resendCounts.set(id, (this.resendCounts.get(id) ?? 0) + 1)
  }

  async createRole(request: CreateRoleRequest): Promise<TeamRole> {
    await this.delay()
    this.assertValidRoleRequest(request)
    const role = this.makeRole(request, `custom_${this.nextRoleId++}`)
    this.roles = [...this.roles, role]
    return cloneRole(role)
  }

  async updateRole(id: string, request: UpdateRoleRequest): Promise<TeamRole> {
    await this.delay()
    const current = this.findMutableRole(id)
    this.assertValidRoleRequest(request, id)
    const updated: TeamRole = { ...current, ...request, permissions: filterAssignablePermissions(request.permissions) }
    this.roles = this.roles.map((role) => role.id === id ? updated : role)
    return cloneRole(updated)
  }

  async cloneRole(id: string, request: CloneRoleRequest): Promise<TeamRole> {
    await this.delay()
    this.findMutableRole(id)
    this.assertValidRoleRequest(request)
    const role = this.makeRole(request, `custom_${this.nextRoleId++}`)
    this.roles = [...this.roles, role]
    return cloneRole(role)
  }

  async deleteRole(id: string): Promise<void> {
    await this.delay()
    this.findMutableRole(id)
    if (this.members.some((member) => member.roleId === id)) throw new TeamServiceError('ROLE_IN_USE')
    this.roles = this.roles.filter((role) => role.id !== id)
  }

  private assertValidRoleRequest(request: RoleWriteRequest, editingRoleId?: string) {
    const errorCode = validateRoleRequest(request, this.roles, editingRoleId)
    if (errorCode) throw new TeamServiceError(errorCode)
  }

  private findMutableRole(id: string): TeamRole {
    const role = this.roles.find((item) => item.id === id)
    if (!role) throw new TeamServiceError('ROLE_NOT_FOUND')
    if (role.isOwner) throw new TeamServiceError('OWNER_ROLE_PROTECTED')
    return role
  }

  private makeRole(request: RoleWriteRequest, id: string): TeamRole {
    return {
      id,
      name: request.name.trim(),
      nameAr: request.nameAr.trim() || request.name.trim(),
      description: request.description.trim(),
      descriptionAr: request.descriptionAr.trim() || request.description.trim(),
      isOwner: false,
      isCustom: true,
      permissions: filterAssignablePermissions(request.permissions),
    }
  }

  private delay(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 80))
  }
}

export const mockTeamService = new MockTeamService()
