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
  })
}

export function createPasswordChangeSchema(messages: {
  required: string
  passwordMismatch: string
}) {
  return z.object({
    currentPassword: z.string().min(1, messages.required),
    newPassword: z.string().min(1, messages.required),
    confirmPassword: z.string().min(1, messages.required),
  }).refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: messages.passwordMismatch,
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
