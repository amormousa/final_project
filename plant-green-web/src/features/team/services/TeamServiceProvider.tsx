import type { PropsWithChildren } from 'react'
import type { TeamService } from './team.service'
import { mockTeamService } from './team.mock.service'
import { TeamServiceContext } from './TeamServiceContext'

export function TeamServiceProvider({
  service = mockTeamService,
  children,
}: PropsWithChildren<{ service?: TeamService }>) {
  return <TeamServiceContext.Provider value={service}>{children}</TeamServiceContext.Provider>
}
