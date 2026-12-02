import type { Farm } from '../../header/types'

export interface ProfileData {
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  profilePicture: File | null
}

export interface ProfileUpdateData extends ProfileData {
  newPassword?: string
}

export interface ProfileUpdateResult {
  profile: ProfileData
  passwordUpdated: boolean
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
