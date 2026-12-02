import { MOCK_FARMS } from '../../../data/mock/farms'
import type { Farm } from '../../header/types'
import {
  MOCK_ACTIVE_SESSIONS,
  MOCK_BUSINESS_INFO,
  MOCK_NOTIFICATION_PREFERENCES,
  MOCK_PRIVACY_SETTINGS,
  MOCK_PROFILE,
  MOCK_SECURITY_SETTINGS,
  MOCK_USER_PREFERENCES,
} from '../data/mock/account'
import type {
  ActiveSession,
  BusinessInfoData,
  FarmInformationData,
  NotificationPreferencesData,
  PasswordUpdateData,
  PrivacySettingsData,
  ProfileData,
  SecuritySettingsData,
  UserPreferencesData,
} from '../types/account.types'
import { mockDelay } from '../../../services/mockDelay'

let profileState = { ...MOCK_PROFILE }
let businessInfoState = { ...MOCK_BUSINESS_INFO }
let securitySettingsState = { ...MOCK_SECURITY_SETTINGS }
let activeSessionsState = MOCK_ACTIVE_SESSIONS.map((session) => ({ ...session }))
let notificationPreferencesState = copyNotificationPreferences(MOCK_NOTIFICATION_PREFERENCES)
let userPreferencesState = { ...MOCK_USER_PREFERENCES }
let privacySettingsState = { ...MOCK_PRIVACY_SETTINGS }

const copyProfile = (profile: ProfileData): ProfileData => ({ ...profile })
const copyBusinessInfo = (businessInfo: BusinessInfoData): BusinessInfoData => ({ ...businessInfo })
function copyNotificationPreferences(
  preferences: NotificationPreferencesData,
): NotificationPreferencesData {
  return {
    irrigation: { ...preferences.irrigation },
    soilMoisture: { ...preferences.soilMoisture },
    weather: { ...preferences.weather },
    deviceSensor: { ...preferences.deviceSensor },
    security: { ...preferences.security },
    teamActivity: { ...preferences.teamActivity },
    systemUpdates: { ...preferences.systemUpdates },
  }
}
const copyFarm = (farm: Farm): Farm => ({
  ...farm,
  mainCrops: [...farm.mainCrops],
  documents: farm.documents.map((document) => ({ ...document })),
  insuranceSummary: farm.insuranceSummary ? { ...farm.insuranceSummary } : undefined,
})
let farmInformationState = MOCK_FARMS.map(copyFarm)

function findFarm(farmId: string): Farm {
  const farm = farmInformationState.find((candidate) => candidate.id === farmId)
  if (!farm) throw new Error(`Unknown farm id: ${farmId}`)
  return farm
}

export async function getProfile(): Promise<ProfileData> {
  await mockDelay(undefined)
  return copyProfile(profileState)
}

export async function updateProfile(data: ProfileData): Promise<ProfileData> {
  await mockDelay(undefined)
  profileState = {
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    dateOfBirth: data.dateOfBirth,
    profilePicture: data.profilePicture,
  }
  return copyProfile(profileState)
}

export async function getBusinessInfo(): Promise<BusinessInfoData> {
  await mockDelay(undefined)
  return copyBusinessInfo(businessInfoState)
}

export async function updateBusinessInfo(data: BusinessInfoData): Promise<BusinessInfoData> {
  await mockDelay(undefined)
  businessInfoState = {
    ...data,
    legalCompanyName: data.legalCompanyName.trim(),
    brandName: data.brandName.trim(),
    vatNumber: data.vatNumber.trim(),
    website: data.website.trim(),
    facebook: data.facebook.trim(),
    instagram: data.instagram.trim(),
    twitterX: data.twitterX.trim(),
    linkedin: data.linkedin.trim(),
  }
  return copyBusinessInfo(businessInfoState)
}

export async function getSecuritySettings(): Promise<SecuritySettingsData> {
  await mockDelay(undefined)
  return { ...securitySettingsState }
}

export async function updatePassword(data: PasswordUpdateData): Promise<void> {
  if (!data.currentPassword || !data.newPassword) throw new Error('Both password fields are required')
  await mockDelay(undefined)
}

export async function toggleTwoFactor(): Promise<SecuritySettingsData> {
  await mockDelay(undefined)
  securitySettingsState = { twoFactorEnabled: !securitySettingsState.twoFactorEnabled }
  return { ...securitySettingsState }
}

export async function getActiveSessions(): Promise<ActiveSession[]> {
  await mockDelay(undefined)
  return activeSessionsState.map((session) => ({ ...session }))
}

export async function endSession(sessionId: string): Promise<void> {
  await mockDelay(undefined)
  if (!activeSessionsState.some((session) => session.id === sessionId)) {
    throw new Error(`Unknown session id: ${sessionId}`)
  }
  activeSessionsState = activeSessionsState.filter((session) => session.id !== sessionId)
}

export async function getNotificationPreferences(): Promise<NotificationPreferencesData> {
  await mockDelay(undefined)
  return copyNotificationPreferences(notificationPreferencesState)
}

export async function updateNotificationPreferences(
  data: NotificationPreferencesData,
): Promise<NotificationPreferencesData> {
  await mockDelay(undefined)
  notificationPreferencesState = copyNotificationPreferences(data)
  return copyNotificationPreferences(notificationPreferencesState)
}

export async function getUserPreferences(): Promise<UserPreferencesData> {
  await mockDelay(undefined)
  return { ...userPreferencesState }
}

export async function updateUserPreferences(
  data: UserPreferencesData,
): Promise<UserPreferencesData> {
  await mockDelay(undefined)
  if (!MOCK_FARMS.some((farm) => farm.id === data.defaultFarmId)) {
    throw new Error(`Unknown farm id: ${data.defaultFarmId}`)
  }
  userPreferencesState = { ...data }
  return { ...userPreferencesState }
}

export async function getPrivacySettings(): Promise<PrivacySettingsData> {
  await mockDelay(undefined)
  return { ...privacySettingsState }
}

export async function updatePrivacySettings(
  data: PrivacySettingsData,
): Promise<PrivacySettingsData> {
  await mockDelay(undefined)
  privacySettingsState = { ...data }
  return { ...privacySettingsState }
}

export async function requestDataExport(): Promise<void> {
  await mockDelay(undefined)
}

export async function requestAccountDeletion(): Promise<void> {
  await mockDelay(undefined)
}

export async function getFarmInformation(farmId: string): Promise<Farm> {
  await mockDelay(undefined)
  return copyFarm(findFarm(farmId))
}

export async function updateFarmInformation(
  farmId: string,
  data: FarmInformationData,
): Promise<Farm> {
  await mockDelay(undefined)
  const currentFarm = findFarm(farmId)
  const updatedFarm: Farm = {
    ...currentFarm,
    ...data,
    mainCrops: [...data.mainCrops],
    documents: data.documents.map((document) => ({ ...document })),
    insuranceSummary: data.insuranceSummary ? { ...data.insuranceSummary } : undefined,
  }
  farmInformationState = farmInformationState.map((farm) => (
    farm.id === farmId ? updatedFarm : farm
  ))
  return copyFarm(updatedFarm)
}
