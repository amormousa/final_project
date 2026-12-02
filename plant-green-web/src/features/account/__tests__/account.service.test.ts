import { describe, expect, it } from 'vitest'
import { MOCK_USER } from '../../../data/mock/user'
import { getBusinessInfo, getProfile, updateBusinessInfo, updateProfile } from '../services/account.service'

describe('account mock service', () => {
  it('uses the existing mock user identity and stores profile updates in memory', async () => {
    const profile = await getProfile()
    expect(profile.email).toBe(MOCK_USER.email)
    expect(profile.firstName).toBe(MOCK_USER.firstName)

    const result = await updateProfile({ ...profile, firstName: '  Sam  ', newPassword: 'new-password' })
    expect(result.profile.firstName).toBe('Sam')
    expect(result.passwordUpdated).toBe(true)
    expect((await getProfile()).firstName).toBe('Sam')
  })

  it('stores business information updates in memory', async () => {
    const businessInfo = await getBusinessInfo()
    await updateBusinessInfo({ ...businessInfo, brandName: '  Green Fields  ' })
    expect((await getBusinessInfo()).brandName).toBe('Green Fields')
  })
})
