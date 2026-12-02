import { MOCK_USER } from '../../../../data/mock/user'
import type { AccountIndustryOption, BusinessInfoData, ProfileData } from '../../types/account.types'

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
