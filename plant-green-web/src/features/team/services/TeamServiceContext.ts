import { createContext, useContext } from 'react'
import type { TeamService } from './team.service'
import { mockTeamService } from './team.mock.service'

export const TeamServiceContext = createContext<TeamService>(mockTeamService)

export function useTeamService(): TeamService {
  return useContext(TeamServiceContext)
}
