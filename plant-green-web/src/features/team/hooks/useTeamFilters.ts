import { useMemo, useState } from 'react'
import { filterTeamMembers, getStatusCounts } from '../utils/team.utils'
import type { MemberStatus, TeamMember } from '../types/team.types'

export function useTeamFilters(members: TeamMember[]) {
  const [status, setStatus] = useState<MemberStatus>('active')
  const [search, setSearch] = useState('')
  const [roleId, setRoleId] = useState('')
  const [farmId, setFarmId] = useState('')

  const statusCounts = useMemo(() => getStatusCounts(members), [members])
  const filteredMembers = useMemo(
    () => filterTeamMembers(members, { status, search, roleId, farmId }),
    [farmId, members, roleId, search, status],
  )

  return {
    status,
    setStatus,
    search,
    setSearch,
    roleId,
    setRoleId,
    farmId,
    setFarmId,
    statusCounts,
    filteredMembers,
  }
}
