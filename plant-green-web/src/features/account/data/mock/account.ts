import { MOCK_USER } from '../../../../data/mock/user'
import type {
  AccountIndustryOption,
  ActiveSession,
  BusinessInfoData,
  NotificationPreferencesData,
  ProfileData,
  PrivacySettingsData,
  SecuritySettingsData,
  UserPreferencesData,
} from '../../types/account.types'
import { MOCK_FARMS } from '../../../../data/mock/farms'

export const MOCK_PROFILE: ProfileData = {
  firstName: MOCK_USER.firstName,
  lastName: MOCK_USER.lastName,
  email: MOCK_USER.email,
  phone: '1012345678',
  dateOfBirth: '',
  profilePicture: null,
}

export const MOCK_BUSINESS_INFO: BusinessInfoData = {
  legalCompanyName: 'Plant Green Agriculture LLC',
  brandName: 'Plant Green',
  vatNumber: '',
  industry: '',
  companyRegistrationDocument: null,
  website: '',
  facebook: '',
  instagram: '',
  twitterX: '',
  linkedin: '',
}

export const MOCK_SECURITY_SETTINGS: SecuritySettingsData = {
  twoFactorEnabled: false,
}

export const MOCK_ACTIVE_SESSIONS: ActiveSession[] = [
  {
    id: 'session-current',
    device: 'Windows PC',
    browser: 'Chrome',
    location: 'Cairo, Egypt',
    lastActivity: '2026-12-02T00:20:00.000Z',
    isCurrentDevice: true,
  },
  {
    id: 'session-mobile',
    device: 'iPhone 15',
    browser: 'Safari',
    location: 'Alexandria, Egypt',
    lastActivity: '2026-12-01T18:45:00.000Z',
    isCurrentDevice: false,
  },
  {
    id: 'session-laptop',
    device: 'MacBook Air',
    browser: 'Firefox',
    location: 'Amman, Jordan',
    lastActivity: '2026-11-29T10:15:00.000Z',
    isCurrentDevice: false,
  },
]

export const MOCK_NOTIFICATION_PREFERENCES: NotificationPreferencesData = {
  irrigation: { inApp: true, email: true },
  soilMoisture: { inApp: true, email: false },
  weather: { inApp: true, email: true },
  deviceSensor: { inApp: true, email: true },
  security: { inApp: true, email: true },
  teamActivity: { inApp: true, email: false },
  systemUpdates: { inApp: true, email: false },
}

export const MOCK_USER_PREFERENCES: UserPreferencesData = {
  defaultFarmId: MOCK_FARMS[0].id,
}

export const MOCK_PRIVACY_SETTINGS: PrivacySettingsData = {
  shareMinimumDataWithAI: false,
}

export const MOCK_INDUSTRIES: AccountIndustryOption[] = [
  { value: 'crop-production', labelKey: 'accountSettings.industries.cropProduction' },
  { value: 'livestock', labelKey: 'accountSettings.industries.livestock' },
  { value: 'agri-technology', labelKey: 'accountSettings.industries.agriTechnology' },
  { value: 'farm-equipment', labelKey: 'accountSettings.industries.farmEquipment' },
  { value: 'irrigation', labelKey: 'accountSettings.industries.irrigation' },
  { value: 'agricultural-inputs', labelKey: 'accountSettings.industries.agriculturalInputs' },
  { value: 'food-processing', labelKey: 'accountSettings.industries.foodProcessing' },
  { value: 'other', labelKey: 'accountSettings.industries.other' },
]
