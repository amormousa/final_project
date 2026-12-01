import type { Farm, TeamMember } from '../types/team.types'
import { DEFAULT_TEAM_ROLES } from './team.permissions'

export const MOCK_FARMS: Farm[] = [
  { id: 'farm_1', name: 'North Farm', nameAr: 'المزرعة الشمالية' },
  { id: 'farm_2', name: 'Delta Greenhouse', nameAr: 'صوبة الدلتا' },
  { id: 'farm_3', name: 'Oasis Field', nameAr: 'حقل الواحة' },
]

export const MOCK_TEAM_ROLES = DEFAULT_TEAM_ROLES

export const MOCK_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'm1',
    name: 'Khaled Mansour',
    email: 'khaled@example.com',
    phone: '+201001110001',
    roleId: 'role_owner',
    status: 'active',
    farmAccess: { mode: 'all', farmIds: [] },
    lastActiveAt: '2026-12-01T08:30:00Z',
  },
  {
    id: 'm2',
    name: 'Mona Adel',
    email: 'mona@example.com',
    phone: '+201001110002',
    roleId: 'role_manager',
    status: 'active',
    farmAccess: { mode: 'all', farmIds: [] },
    lastActiveAt: '2026-12-01T07:10:00Z',
  },
  {
    id: 'm3',
    name: 'Youssef Samir',
    email: 'youssef@example.com',
    phone: '',
    roleId: 'role_agronomist',
    status: 'active',
    farmAccess: { mode: 'selected', farmIds: ['farm_1', 'farm_2'] },
    lastActiveAt: '2026-11-30T16:45:00Z',
  },
  {
    id: 'm4',
    name: 'Hassan Fathy',
    email: 'hassan@example.com',
    phone: '+201001110004',
    roleId: 'role_operator',
    status: 'active',
    farmAccess: { mode: 'selected', farmIds: ['farm_3'] },
    lastActiveAt: '2026-11-29T05:20:00Z',
  },
  {
    id: 'm5',
    name: 'Nour Ibrahim',
    email: 'nour@example.com',
    phone: '+201001110005',
    roleId: 'role_finance',
    status: 'pending',
    farmAccess: { mode: 'all', farmIds: [] },
    lastActiveAt: null,
  },
  {
    id: 'm6',
    name: 'Tarek Wahba',
    email: 'tarek@example.com',
    phone: '+201001110006',
    roleId: 'role_operator',
    status: 'inactive',
    farmAccess: { mode: 'selected', farmIds: ['farm_1'] },
    lastActiveAt: '2026-10-12T09:00:00Z',
  },
]
