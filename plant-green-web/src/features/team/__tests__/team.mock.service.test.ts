import { describe, expect, it } from 'vitest'
import { MockTeamService } from '../services/team.mock.service'
import type { CreateRoleRequest, InviteMemberRequest } from '../types/team.types'

const inviteRequest: InviteMemberRequest = {
  name: 'Sara Ali',
  email: 'sara@example.com',
  phone: '+201001234567',
  roleId: 'role_agronomist',
  farmAccess: { mode: 'selected', farmIds: ['farm_1', 'farm_2'] },
}

const roleRequest: CreateRoleRequest = {
  name: 'Greenhouse Lead',
  nameAr: 'مسؤول الصوبة',
  description: 'Soil and irrigation access',
  descriptionAr: 'صلاحيات التربة والري',
  permissions: ['soil.view', 'irrigation.manual', 'roles.manage'],
}

describe('MockTeamService', () => {
  it('returns an asynchronous invitation in pending status with its farm scope', async () => {
    const service = new MockTeamService()
    const member = await service.inviteMember(inviteRequest)

    expect(member.status).toBe('pending')
    expect(member.farmAccess).toEqual({ mode: 'selected', farmIds: ['farm_1', 'farm_2'] })
    expect((await service.getMembers()).some((item) => item.id === member.id)).toBe(true)
  })

  it('rejects duplicate invitations case-insensitively', async () => {
    const service = new MockTeamService()
    await expect(service.inviteMember({ ...inviteRequest, email: 'KHALED@EXAMPLE.COM' }))
      .rejects.toMatchObject({ code: 'DUPLICATE_EMAIL' })
  })

  it('protects the owner and prevents deleting roles assigned to members', async () => {
    const service = new MockTeamService()
    await expect(service.updateMemberStatus('m1', 'inactive'))
      .rejects.toMatchObject({ code: 'OWNER_ROLE_PROTECTED' })
    await expect(service.deleteRole('role_operator'))
      .rejects.toMatchObject({ code: 'ROLE_IN_USE' })
  })

  it('filters owner-only permissions when creating a custom role', async () => {
    const service = new MockTeamService()
    const role = await service.createRole(roleRequest)

    expect(role.isCustom).toBe(true)
    expect(role.permissions).toContain('soil.view')
    expect(role.permissions).not.toContain('roles.manage')
  })
})
