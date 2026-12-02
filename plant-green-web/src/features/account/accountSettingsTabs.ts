import type { ApplicationRole } from '../../core/permissions/roles'

export const ACCOUNT_TABS = [
  { id: 'profile', labelKey: 'accountSettings.tabs.profile' },
  { id: 'business', labelKey: 'accountSettings.tabs.business' },
  { id: 'farm', labelKey: 'accountSettings.tabs.farm' },
  { id: 'security', labelKey: 'accountSettings.tabs.security' },
  { id: 'notifications', labelKey: 'accountSettings.tabs.notifications' },
  { id: 'preferences', labelKey: 'accountSettings.tabs.preferences' },
  { id: 'privacy', labelKey: 'accountSettings.tabs.privacy' },
] as const

export function getAccountTabsForRole(role: ApplicationRole | null) {
  // TODO: confirm with backend — using role as a temporary proxy for account type
  const isBusinessAccount = role === 'business'
  return isBusinessAccount ? ACCOUNT_TABS : ACCOUNT_TABS.filter((tab) => tab.id !== 'business')
}
