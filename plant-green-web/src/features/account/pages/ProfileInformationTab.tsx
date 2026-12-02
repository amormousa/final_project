import { useEffect, useState, type FormEvent } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { FileUpload, TextField } from '../../../components/forms'
import { getProfile, updateProfile } from '../services/account.service'
import type { ProfileData } from '../types/account.types'
import { createProfileSchema } from '../utils/account.validation'

type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>

const EMPTY_PROFILE: ProfileFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  profilePicture: null,
  newPassword: '',
}

function toFormValues(profile: ProfileData): ProfileFormValues {
  return { ...profile, newPassword: '' }
}

function ProfilePictureAvatar({ file, initials }: { file: File | null; initials: string }) {
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null)
  const previewUrl = preview?.file === file ? preview.url : null

  useEffect(() => {
    if (!file) return

    let active = true
    const reader = new FileReader()
    reader.onload = () => {
      if (active && typeof reader.result === 'string') setPreview({ file, url: reader.result })
    }
    reader.readAsDataURL(file)

    return () => {
      active = false
      if (reader.readyState === FileReader.LOADING) reader.abort()
    }
  }, [file])

  return (
    <div className="account-form__avatar" aria-hidden="true">
      {previewUrl ? <img src={previewUrl} alt="" /> : <span>{initials}</span>}
    </div>
  )
}

export function ProfileInformationTab() {
  const { t, i18n } = useTranslation()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [savedProfile, setSavedProfile] = useState<ProfileData | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)
  const [passwordVisible, setPasswordVisible] = useState(false)
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const validationSchema = createProfileSchema({
    required: t('accountSettings.messages.required'),
    invalidEmail: t('accountSettings.messages.invalidEmail'),
  })
  const {
    control,
    getValues,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ProfileFormValues>({ defaultValues: EMPTY_PROFILE })
  const [watchedFirstName, watchedLastName, picture] = useWatch({
    control,
    name: ['firstName', 'lastName', 'profilePicture'],
  })

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      try {
        const profile = await getProfile()
        if (!active) return
        setSavedProfile(profile)
        reset(toFormValues(profile))
      } catch {
        if (active) setLoadError(true)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadProfile()
    return () => {
      active = false
    }
  }, [reset])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus(null)
    clearErrors()
    const values = getValues()
    const result = validationSchema.safeParse(values)

    if (!result.success) {
      const reportedFields = new Set<string>()
      for (const issue of result.error.issues) {
        const field = issue.path[0]
        if (
          (field === 'firstName' || field === 'lastName' || field === 'email' || field === 'phone')
          && !reportedFields.has(field)
        ) {
          setError(field, { type: 'zod', message: issue.message })
          reportedFields.add(field)
        }
      }
      return
    }

    setIsSaving(true)
    try {
      const result = await updateProfile(values)
      setSavedProfile(result.profile)
      reset(toFormValues(result.profile))
      setPasswordVisible(false)
      setStatus({
        kind: 'success',
        message: t(result.passwordUpdated
          ? 'accountSettings.messages.profileSavedWithPassword'
          : 'accountSettings.messages.profileSaved'),
      })
    } catch {
      setStatus({ kind: 'error', message: t('accountSettings.messages.saveError') })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (!savedProfile) return
    reset(toFormValues(savedProfile))
    clearErrors()
    setPasswordVisible(false)
    setStatus(null)
  }

  const firstName = watchedFirstName.trim()
  const lastName = watchedLastName.trim()
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toLocaleUpperCase() || 'PG'

  if (isLoading) {
    return <p className="account-form__message" role="status">{t('accountSettings.messages.loading')}</p>
  }

  if (loadError) {
    return <p className="account-form__message account-form__message--error" role="alert">{t('accountSettings.messages.loadError')}</p>
  }

  return (
    <form className="account-form" noValidate onSubmit={onSubmit} dir={isRtl ? 'rtl' : 'ltr'}>
      <section className="account-form__picture-card" aria-labelledby="account-profile-picture-heading">
        <ProfilePictureAvatar file={picture} initials={initials} />
        <div className="account-form__picture-content">
          <h3 id="account-profile-picture-heading">{t('accountSettings.profile.pictureHeading')}</h3>
          <p>{t('accountSettings.profile.pictureHelper')}</p>
          <Controller
            name="profilePicture"
            control={control}
            render={({ field }) => (
              <FileUpload
                label={t('accountSettings.profile.pictureUploadLabel')}
                file={field.value}
                onFileChange={(file) => {
                  field.onChange(file)
                  setStatus(null)
                }}
                accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                acceptedTypesLabel={t('accountSettings.profile.pictureAcceptedTypes')}
                maxSizeBytes={5 * 1024 * 1024}
                maxSizeLabel={t('accountSettings.profile.pictureMaxSize')}
                dropPrompt={t('accountSettings.profile.pictureDropPrompt')}
                browseLabel={t('accountSettings.profile.browse')}
                replaceLabel={t('accountSettings.profile.replacePicture')}
                removeLabel={t('accountSettings.profile.removePicture')}
                invalidTypeMessage={t('accountSettings.profile.invalidPictureType')}
                fileTooLargeMessage={t('accountSettings.profile.pictureTooLarge')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
        </div>
      </section>

      <section className="account-form__section" aria-labelledby="account-contact-details-heading">
        <h3 id="account-contact-details-heading">{t('accountSettings.profile.contactDetails')}</h3>
        <div className="account-form__grid">
          <Controller
            name="firstName"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  clearErrors('firstName')
                  setStatus(null)
                }}
                label={t('accountSettings.profile.firstName')}
                required
                error={errors.firstName?.message}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="lastName"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  clearErrors('lastName')
                  setStatus(null)
                }}
                label={t('accountSettings.profile.lastName')}
                required
                error={errors.lastName?.message}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                type="email"
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  clearErrors('email')
                  setStatus(null)
                }}
                label={t('accountSettings.profile.emailAddress')}
                helperText={t('accountSettings.profile.emailHelper')}
                required
                error={errors.email?.message}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                type="tel"
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  clearErrors('phone')
                  setStatus(null)
                }}
                label={t('accountSettings.profile.phoneNumber')}
                helperText={t('accountSettings.profile.phoneHelper')}
                leadingAdornment={<span dir="ltr">+20</span>}
                required
                error={errors.phone?.message}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="dateOfBirth"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                type="date"
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.profile.dateOfBirth')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
        </div>
      </section>

      <section className="account-form__section" aria-labelledby="account-password-heading">
        <h3 id="account-password-heading">{t('accountSettings.profile.passwordSection')}</h3>
        <div className="account-form__password-field">
          <Controller
            name="newPassword"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                type={passwordVisible ? 'text' : 'password'}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.profile.newPassword')}
                helperText={t('accountSettings.profile.passwordHelper')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <button
            className="account-form__text-button"
            type="button"
            aria-pressed={passwordVisible}
            onClick={() => setPasswordVisible((visible) => !visible)}
          >
            {t(passwordVisible ? 'accountSettings.profile.hidePassword' : 'accountSettings.profile.showPassword')}
          </button>
        </div>
      </section>

      {status && (
        <p
          className={`account-form__message account-form__message--${status.kind}`}
          role={status.kind === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {status.message}
        </p>
      )}

      <div className="account-form__actions">
        <button className="pg-form-button" type="submit" disabled={isSaving}>
          {t('accountSettings.actions.saveChanges')}
        </button>
        <button className="pg-form-button pg-form-button--secondary" type="button" disabled={isSaving} onClick={handleCancel}>
          {t('accountSettings.actions.cancel')}
        </button>
      </div>
    </form>
  )
}
