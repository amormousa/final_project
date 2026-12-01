import { useCallback, useEffect, useRef, useState } from 'react'
import { useTeamService } from '../services/TeamServiceContext'
import type { Farm, InviteMemberRequest, MemberAccessStatus, TeamMember } from '../types/team.types'

export function useTeamMembers() {
  const service = useTeamService()
  const [members, setMembers] = useState<TeamMember[]>([])
  const [farms, setFarms] = useState<Farm[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const requestGeneration = useRef(0)

  useEffect(() => {
    let active = true
    const requestId = ++requestGeneration.current

    Promise.all([service.getMembers(), service.getFarms()])
      .then(([nextMembers, nextFarms]) => {
        if (!active || requestId !== requestGeneration.current) return
        setMembers(nextMembers)
        setFarms(nextFarms)
        setError(null)
      })
      .catch((cause: unknown) => {
        if (!active || requestId !== requestGeneration.current) return
        setError(cause instanceof Error ? cause : new Error('Failed to load team members and farms.'))
      })
      .finally(() => {
        if (active && requestId === requestGeneration.current) setLoading(false)
      })

    return () => {
      active = false
      requestGeneration.current += 1
    }
  }, [retryCount, service])

  const retry = useCallback(() => {
    setError(null)
    setLoading(true)
    setRetryCount((count) => count + 1)
  }, [])

  const inviteMember = useCallback(async (request: InviteMemberRequest) => {
    const created = await service.inviteMember(request)
    requestGeneration.current += 1
    setMembers((current) => [created, ...current])
    return created
  }, [service])

  const updateMemberStatus = useCallback(async (id: string, status: MemberAccessStatus) => {
    const updated = await service.updateMemberStatus(id, status)
    requestGeneration.current += 1
    setMembers((current) => current.map((member) => member.id === id ? updated : member))
    return updated
  }, [service])

  const resendInvitation = useCallback((id: string) => service.resendInvitation(id), [service])

  return {
    members,
    farms,
    loading,
    error,
    retry,
    inviteMember,
    updateMemberStatus,
    resendInvitation,
  }
}
