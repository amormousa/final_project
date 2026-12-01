import { describe, expect, it } from 'vitest'
import { MOCK_FARMS, MOCK_TEAM_MEMBERS, MOCK_TEAM_ROLES } from '../data/team.mock'
import { inviteMemberToDto } from '../types/team.dto'
import { getEffectiveRolePermissions, getStatusCounts, filterTeamMembers } from '../utils/team.utils'
import { validateInviteMember } from '../utils/team.validators'

describe('team helpers', () => {
  it('derives status counts and filters on status, search, role, and farm', () => {
    expect(getStatusCounts(MOCK_TEAM_MEMBERS)).toEqual({ active: 4, pending: 1, inactive: 1 })
    expect(filterTeamMembers(MOCK_TEAM_MEMBERS, {
      status: 'active',
      search: 'MONA@EXAMPLE',
      roleId: 'role_manager',
      farmId: 'farm_2',
    }).map((member) => member.id)).toEqual(['m2'])
  })

  it('unions role templates while honoring permission exclusions', () => {
    const permissions = getEffectiveRolePermissions(
      MOCK_TEAM_ROLES,
      ['role_manager', 'role_operator'],
      ['orders.view'],
      ['irrigation.manual'],
    )
    expect(permissions).toContain('store.checkout')
    expect(permissions).toContain('orders.view')
    expect(permissions).not.toContain('irrigation.manual')
  })

  it('validates duplicate emails without case sensitivity and rejects invalid farm scope', () => {
    const duplicateError = validateInviteMember({
      name: 'Another owner',
      email: 'KHALED@EXAMPLE.COM',
      phone: '',
      roleId: 'role_manager',
      farmAccess: { mode: 'all', farmIds: [] },
    }, MOCK_TEAM_MEMBERS, MOCK_TEAM_ROLES, MOCK_FARMS)
    expect(duplicateError).toBe('DUPLICATE_EMAIL')

    const invalidFarmError = validateInviteMember({
      name: 'New teammate',
      email: 'new@example.com',
      phone: '',
      roleId: 'role_manager',
      farmAccess: { mode: 'selected', farmIds: ['missing-farm'] },
    }, MOCK_TEAM_MEMBERS, MOCK_TEAM_ROLES, MOCK_FARMS)
    expect(invalidFarmError).toBe('INVALID_FARM_ACCESS')
  })

  it('maps domain invitation data to the backend request shape', () => {
    expect(inviteMemberToDto({
      name: 'New teammate',
      email: 'new@example.com',
      phone: '',
      roleId: 'role_manager',
      farmAccess: { mode: 'selected', farmIds: ['farm_2'] },
    })).toEqual({
      name: 'New teammate',
      email: 'new@example.com',
      phone: '',
      role_id: 'role_manager',
      farm_access: { mode: 'selected', farm_ids: ['farm_2'] },
    })
  })
})
