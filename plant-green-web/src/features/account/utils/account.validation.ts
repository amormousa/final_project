import { z } from 'zod'

export interface AccountValidationMessages {
  required: string
  invalidEmail: string
}

export function createProfileSchema(messages: AccountValidationMessages) {
  return z.object({
    firstName: z.string().trim().min(1, messages.required),
    lastName: z.string().trim().min(1, messages.required),
    email: z.string().trim().min(1, messages.required).email(messages.invalidEmail),
    phone: z.string().trim().min(1, messages.required),
    dateOfBirth: z.string(),
    profilePicture: z.custom<File | null>(),
    newPassword: z.string(),
  })
}

export function createBusinessInfoSchema(messages: AccountValidationMessages) {
  return z.object({
    legalCompanyName: z.string().trim().min(1, messages.required),
    brandName: z.string().trim().min(1, messages.required),
    vatNumber: z.string(),
    industry: z.string().trim().min(1, messages.required),
    companyRegistrationDocument: z.custom<File | null>(),
    website: z.string(),
    facebook: z.string(),
    instagram: z.string(),
    twitterX: z.string(),
    linkedin: z.string(),
  })
}
