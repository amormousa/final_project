import { useCallback, useEffect, useRef, useState } from 'react'
import { useTeamService } from '../services/TeamServiceContext'
import type { CloneRoleRequest, CreateRoleRequest, TeamRole, UpdateRoleRequest } from '../types/team.types'

export function useTeamRoles() {
  const service = useTeamService()
  const [roles, setRoles] = useState<TeamRole[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const requestGeneration = useRef(0)

  useEffect(() => {
    let active = true
    const requestId = ++requestGeneration.current

    service.getRoles()
      .then((nextRoles) => {
        if (!active || requestId !== requestGeneration.current) return
        setRoles(nextRoles)
        setError(null)
      })
      .catch((cause: unknown) => {
        if (!active || requestId !== requestGeneration.current) return
        setError(cause instanceof Error ? cause : new Error('Failed to load team roles.'))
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

  const createRole = useCallback(async (request: CreateRoleRequest) => {
    const created = await service.createRole(request)
    requestGeneration.current += 1
    setRoles((current) => [...current, created])
    return created
  }, [service])

  const updateRole = useCallback(async (id: string, request: UpdateRoleRequest) => {
    const updated = await service.updateRole(id, request)
    requestGeneration.current += 1
    setRoles((current) => current.map((role) => role.id === id ? updated : role))
    return updated
  }, [service])

  const cloneRole = useCallback(async (id: string, request: CloneRoleRequest) => {
    const cloned = await service.cloneRole(id, request)
    requestGeneration.current += 1
    setRoles((current) => [...current, cloned])
    return cloned
  }, [service])

  const deleteRole = useCallback(async (id: string) => {
    await service.deleteRole(id)
    requestGeneration.current += 1
    setRoles((current) => current.filter((role) => role.id !== id))
  }, [service])

  return { roles, loading, error, retry, createRole, updateRole, cloneRole, deleteRole }
}
