import { describe, expect, it } from 'vitest'
import { MOCK_USER } from '../../../data/mock/user'
import {
  getBusinessInfo,
  getFarmInformation,
  getProfile,
  updateBusinessInfo,
  updateFarmInformation,
  updateProfile,
} from '../services/account.service'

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
})
