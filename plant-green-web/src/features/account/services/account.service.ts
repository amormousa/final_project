import { MOCK_BUSINESS_INFO, MOCK_PROFILE } from '../data/mock/account'
import type {
  BusinessInfoData,
  ProfileData,
  ProfileUpdateData,
  ProfileUpdateResult,
} from '../types/account.types'
import { mockDelay } from '../../../services/mockDelay'

let profileState = { ...MOCK_PROFILE }
let businessInfoState = { ...MOCK_BUSINESS_INFO }

const copyProfile = (profile: ProfileData): ProfileData => ({ ...profile })
const copyBusinessInfo = (businessInfo: BusinessInfoData): BusinessInfoData => ({ ...businessInfo })

export async function getProfile(): Promise<ProfileData> {
  await mockDelay(undefined)
  return copyProfile(profileState)
}

export async function updateProfile(data: ProfileUpdateData): Promise<ProfileUpdateResult> {
  await mockDelay(undefined)
  profileState = {
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    dateOfBirth: data.dateOfBirth,
    profilePicture: data.profilePicture,
  }
  return {
    profile: copyProfile(profileState),
    passwordUpdated: Boolean(data.newPassword?.trim()),
  }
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
