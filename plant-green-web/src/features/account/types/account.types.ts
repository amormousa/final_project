import type { Farm } from '../../header/types'

export interface ProfileData {
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  profilePicture: File | null
}

export interface SecuritySettingsData {
  twoFactorEnabled: boolean
}

export interface PasswordUpdateData {
  currentPassword: string
  newPassword: string
}

export interface ActiveSession {
  id: string
  device: string
  browser: string
  location: string
  lastActivity: string
  isCurrentDevice: boolean
}

export interface NotificationChannelPreference {
  inApp: boolean
  email: boolean
}

export interface NotificationPreferencesData {
  irrigation: NotificationChannelPreference
  soilMoisture: NotificationChannelPreference
  weather: NotificationChannelPreference
  deviceSensor: NotificationChannelPreference
  security: NotificationChannelPreference
  teamActivity: NotificationChannelPreference
  systemUpdates: NotificationChannelPreference
}

export type NotificationPreferenceKey = keyof NotificationPreferencesData

export interface UserPreferencesData {
  defaultFarmId: string
}

export interface PrivacySettingsData {
  shareMinimumDataWithAI: boolean
}

export interface BusinessInfoData {
  legalCompanyName: string
  brandName: string
  vatNumber: string
  industry: string
  companyRegistrationDocument: File | null
  website: string
  facebook: string
  instagram: string
  twitterX: string
  linkedin: string
}

export interface AccountIndustryOption {
  value: string
  labelKey: string
}

export type FarmInformationData = Omit<Farm, 'id' | 'nameKey' | 'locationKey'>
