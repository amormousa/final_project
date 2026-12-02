import { describe, expect, it } from 'vitest'
import {
  createBusinessInfoSchema,
  createPasswordChangeSchema,
  createProfileSchema,
} from '../utils/account.validation'

const validationMessages = {
  required: 'Required',
  invalidEmail: 'Invalid email',
}

describe('account form validation schemas', () => {
  it('requires profile names, email, and phone and checks email format', () => {
    const schema = createProfileSchema(validationMessages)
    const baseProfile = {
      firstName: 'Alex',
      lastName: 'Morgan',
      email: 'alex@example.com',
      phone: '1012345678',
      dateOfBirth: '',
      profilePicture: null,
    }

    expect(schema.safeParse(baseProfile).success).toBe(true)
    expect(schema.safeParse({ ...baseProfile, firstName: '', email: 'invalid' }).success).toBe(false)
  })

  it('requires matching new and confirmation passwords', () => {
    const schema = createPasswordChangeSchema({
      required: 'Required',
      passwordMismatch: 'Passwords do not match',
    })

    expect(schema.safeParse({
      currentPassword: 'current',
      newPassword: 'new-password',
      confirmPassword: 'new-password',
    }).success).toBe(true)
    expect(schema.safeParse({
      currentPassword: 'current',
      newPassword: 'new-password',
      confirmPassword: 'different-password',
    }).success).toBe(false)
  })

  it('requires company identity and industry', () => {
    const schema = createBusinessInfoSchema(validationMessages)
    const baseInfo = {
      legalCompanyName: 'Plant Green Agriculture LLC',
      brandName: 'Plant Green',
      vatNumber: '',
      industry: 'crop-production',
      companyRegistrationDocument: null,
      website: '',
      facebook: '',
      instagram: '',
      twitterX: '',
      linkedin: '',
    }

    expect(schema.safeParse(baseInfo).success).toBe(true)
    expect(schema.safeParse({ ...baseInfo, industry: '' }).success).toBe(false)
  })
})
