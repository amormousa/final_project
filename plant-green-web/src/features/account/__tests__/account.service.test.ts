import { describe, expect, it } from 'vitest'
import { MOCK_USER } from '../../../data/mock/user'
import {
  endSession,
  getBusinessInfo,
  getActiveSessions,
  getFarmInformation,
  getNotificationPreferences,
  getPrivacySettings,
  getProfile,
  getSecuritySettings,
  getUserPreferences,
  requestAccountDeletion,
  requestDataExport,
  toggleTwoFactor,
  updatePrivacySettings,
  updateNotificationPreferences,
  updateUserPreferences,
  updatePassword,
  updateBusinessInfo,
  updateFarmInformation,
  updateProfile,
} from '../services/account.service'

describe('account mock service', () => {
  it('uses the existing mock user identity and stores profile updates in memory', async () => {
    const profile = await getProfile()
    expect(profile.email).toBe(MOCK_USER.email)
    expect(profile.firstName).toBe(MOCK_USER.firstName)

    const updatedProfile = await updateProfile({ ...profile, firstName: '  Sam  ' })
    expect(updatedProfile.firstName).toBe('Sam')
    expect((await getProfile()).firstName).toBe('Sam')
  })

  it('stores business information updates in memory', async () => {
    const businessInfo = await getBusinessInfo()
    await updateBusinessInfo({ ...businessInfo, brandName: '  Green Fields  ' })
    expect((await getBusinessInfo()).brandName).toBe('Green Fields')
  })

  it('loads farm details independently and stores farm information updates in memory', async () => {
    const farm = await getFarmInformation('farm-greenhouse')
    expect(farm.name).toBe('Greenhouse Farm')
    expect(farm.documents.length).toBeGreaterThan(0)

    farm.mainCrops.push('Unsaved crop')
    expect((await getFarmInformation('farm-greenhouse')).mainCrops).not.toContain('Unsaved crop')

    const updatedFarm = await updateFarmInformation('farm-greenhouse', {
      name: farm.name,
      location: farm.location,
      size: 3600,
      areaUnit: farm.areaUnit,
      soilType: farm.soilType,
      mainCrops: ['Cucumbers', 'Sweet peppers'],
      description: farm.description,
      imageUrl: farm.imageUrl,
      documents: farm.documents,
      insuranceSummary: farm.insuranceSummary,
    })

    expect(updatedFarm.size).toBe(3600)
    expect((await getFarmInformation('farm-greenhouse')).size).toBe(3600)
    expect((await getFarmInformation('farm-north')).size).not.toBe(3600)
  })

  it('rejects requests for an unknown farm', async () => {
    await expect(getFarmInformation('missing-farm')).rejects.toThrow('Unknown farm id')
  })

  it('updates mock security settings and removes ended sessions', async () => {
    expect((await getSecuritySettings()).twoFactorEnabled).toBe(false)
    expect((await toggleTwoFactor()).twoFactorEnabled).toBe(true)
    expect((await toggleTwoFactor()).twoFactorEnabled).toBe(false)
    await updatePassword({ currentPassword: 'current', newPassword: 'new' })

    expect((await getActiveSessions()).map((session) => session.id)).toContain('session-mobile')
    await endSession('session-mobile')
    expect((await getActiveSessions()).map((session) => session.id)).not.toContain('session-mobile')
    await expect(endSession('session-mobile')).rejects.toThrow('Unknown session id')
  })

  it('stores notification preference updates as independent mock state', async () => {
    const preferences = await getNotificationPreferences()
    const updatedPreferences = {
      ...preferences,
      irrigation: { ...preferences.irrigation, email: false },
    }

    await updateNotificationPreferences(updatedPreferences)
    expect((await getNotificationPreferences()).irrigation.email).toBe(false)
    expect(preferences.irrigation.email).toBe(true)
    await updateNotificationPreferences(preferences)
  })

  it('stores only the default farm in user preferences', async () => {
    const preferences = await getUserPreferences()
    const updatedPreferences = await updateUserPreferences({ defaultFarmId: 'farm-west' })

    expect(updatedPreferences.defaultFarmId).toBe('farm-west')
    expect((await getUserPreferences()).defaultFarmId).toBe('farm-west')
    await expect(updateUserPreferences({ defaultFarmId: 'missing-farm' })).rejects.toThrow('Unknown farm id')
    await updateUserPreferences(preferences)
  })

  it('stores mock privacy settings and makes export/deletion requests without deleting account data', async () => {
    const settings = await getPrivacySettings()
    const updatedSettings = await updatePrivacySettings({ shareMinimumDataWithAI: true })
    const profileBeforeRequests = await getProfile()

    expect(updatedSettings.shareMinimumDataWithAI).toBe(true)
    expect((await getPrivacySettings()).shareMinimumDataWithAI).toBe(true)
    expect(settings.shareMinimumDataWithAI).toBe(false)

    await expect(requestDataExport()).resolves.toBeUndefined()
    await expect(requestAccountDeletion()).resolves.toBeUndefined()
    expect(await getProfile()).toEqual(profileBeforeRequests)
    await updatePrivacySettings(settings)
  })
})
