import type { ApplicationRole } from '../../core/permissions/roles'

export const ACCOUNT_TABS = [
  { id: 'profile', labelKey: 'accountSettings.tabs.profile', placeholderKey: 'accountSettings.placeholders.profile' },
  { id: 'business', labelKey: 'accountSettings.tabs.business', placeholderKey: 'accountSettings.placeholders.business' },
  { id: 'farm', labelKey: 'accountSettings.tabs.farm', placeholderKey: 'accountSettings.placeholders.farm' },
  { id: 'security', labelKey: 'accountSettings.tabs.security', placeholderKey: 'accountSettings.placeholders.security' },
  { id: 'notifications', labelKey: 'accountSettings.tabs.notifications', placeholderKey: 'accountSettings.placeholders.notifications' },
  { id: 'preferences', labelKey: 'accountSettings.tabs.preferences', placeholderKey: 'accountSettings.placeholders.preferences' },
  { id: 'privacy', labelKey: 'accountSettings.tabs.privacy', placeholderKey: 'accountSettings.placeholders.privacy' },
] as const

export function getAccountTabsForRole(role: ApplicationRole | null) {
  // TODO: confirm with backend — using role as a temporary proxy for account type
  const isBusinessAccount = role === 'business'
  return isBusinessAccount ? ACCOUNT_TABS : ACCOUNT_TABS.filter((tab) => tab.id !== 'business')
}
