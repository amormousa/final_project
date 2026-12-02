import { useEffect, useState, type FormEvent } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { FileUpload, Select, TextField } from '../../../components/forms'
import { MOCK_INDUSTRIES } from '../data/mock/account'
import { getBusinessInfo, updateBusinessInfo } from '../services/account.service'
import type { BusinessInfoData } from '../types/account.types'
import { createBusinessInfoSchema } from '../utils/account.validation'

const EMPTY_BUSINESS_INFO: BusinessInfoData = {
  legalCompanyName: '',
  brandName: '',
  vatNumber: '',
  industry: '',
  companyRegistrationDocument: null,
  website: '',
  facebook: '',
  instagram: '',
  twitterX: '',
  linkedin: '',
}

type BusinessFormValues = z.infer<ReturnType<typeof createBusinessInfoSchema>>

export function BusinessInformationTab() {
  const { t, i18n } = useTranslation()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [savedInfo, setSavedInfo] = useState<BusinessInfoData | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const validationSchema = createBusinessInfoSchema({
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
  } = useForm<BusinessFormValues>({ defaultValues: EMPTY_BUSINESS_INFO })

  useEffect(() => {
    let active = true

    const loadBusinessInfo = async () => {
      try {
        const info = await getBusinessInfo()
        if (!active) return
        setSavedInfo(info)
        reset(info)
      } catch {
        if (active) setLoadError(true)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadBusinessInfo()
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
          (field === 'legalCompanyName' || field === 'brandName' || field === 'industry')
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
      const info = await updateBusinessInfo(values)
      setSavedInfo(info)
      reset(info)
      setStatus({ kind: 'success', message: t('accountSettings.messages.businessSaved') })
    } catch {
      setStatus({ kind: 'error', message: t('accountSettings.messages.saveError') })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (!savedInfo) return
    reset(savedInfo)
    clearErrors()
    setStatus(null)
  }

  if (isLoading) {
    return <p className="account-form__message" role="status">{t('accountSettings.messages.loading')}</p>
  }

  if (loadError) {
    return <p className="account-form__message account-form__message--error" role="alert">{t('accountSettings.messages.loadError')}</p>
  }

  const industryOptions = MOCK_INDUSTRIES.map(({ value, labelKey }) => ({
    value,
    label: t(labelKey),
  }))

  return (
    <form className="account-form" noValidate onSubmit={onSubmit} dir={isRtl ? 'rtl' : 'ltr'}>
      <section className="account-form__section" aria-labelledby="account-company-identity-heading">
        <h3 id="account-company-identity-heading">{t('accountSettings.business.companyIdentity')}</h3>
        <div className="account-form__grid">
          <Controller
            name="legalCompanyName"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  clearErrors('legalCompanyName')
                  setStatus(null)
                }}
                label={t('accountSettings.business.legalCompanyName')}
                required
                error={errors.legalCompanyName?.message}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="brandName"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  clearErrors('brandName')
                  setStatus(null)
                }}
                label={t('accountSettings.business.brandName')}
                required
                error={errors.brandName?.message}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="vatNumber"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.business.vatNumber')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="industry"
            control={control}
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  clearErrors('industry')
                  setStatus(null)
                }}
                label={t('accountSettings.business.industry')}
                options={industryOptions}
                placeholder={t('accountSettings.business.selectIndustry')}
                required
                error={errors.industry?.message}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <div className="account-form__field--full">
            <Controller
              name="companyRegistrationDocument"
              control={control}
              render={({ field }) => (
                <FileUpload
                  label={t('accountSettings.business.companyRegistrationDocument')}
                  helperText={t('accountSettings.business.companyDocumentHelper')}
                  file={field.value}
                  onFileChange={(file) => {
                    field.onChange(file)
                    setStatus(null)
                  }}
                  accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
                  acceptedTypesLabel={t('accountSettings.business.documentAcceptedTypes')}
                  maxSizeBytes={10 * 1024 * 1024}
                  maxSizeLabel={t('accountSettings.business.documentMaxSize')}
                  dropPrompt={t('accountSettings.business.documentDropPrompt')}
                  browseLabel={t('accountSettings.business.browse')}
                  replaceLabel={t('accountSettings.business.replaceDocument')}
                  removeLabel={t('accountSettings.business.removeDocument')}
                  invalidTypeMessage={t('accountSettings.business.invalidDocumentType')}
                  fileTooLargeMessage={t('accountSettings.business.documentTooLarge')}
                  dir={isRtl ? 'rtl' : 'ltr'}
                />
              )}
            />
          </div>
        </div>
      </section>

      <section className="account-form__section" aria-labelledby="account-online-presence-heading">
        <h3 id="account-online-presence-heading">{t('accountSettings.business.onlinePresence')}</h3>
        <div className="account-form__grid">
          <Controller
            name="website"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.business.companyWebsite')}
                placeholder="https://"
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="facebook"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.business.facebook')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="instagram"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.business.instagram')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="twitterX"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.business.twitterX')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="linkedin"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.business.linkedin')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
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
