import { describe, expect, it } from 'vitest'
import { getAccountTabsForRole } from '../accountSettingsTabs'

describe('getAccountTabsForRole', () => {
  it('includes Business Information for a business role', () => {
    const tabIds = getAccountTabsForRole('business').map((tab) => tab.id)
    expect(tabIds).toContain('business')
  })

  it('hides Business Information for a non-business role', () => {
    const tabIds = getAccountTabsForRole('owner').map((tab) => tab.id)
    expect(tabIds).not.toContain('business')
  })
})
