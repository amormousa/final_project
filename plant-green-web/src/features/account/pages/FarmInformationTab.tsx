import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FileUpload, Select, TextField } from '../../../components/forms'
import { useFarmContext } from '../../header/hooks/useFarmContext'
import type { Farm, FarmAreaUnit, FarmDocumentType } from '../../header/types'
import { getFarmInformation, updateFarmInformation } from '../services/account.service'
import type { FarmInformationData } from '../types/account.types'

type FarmFormValues = {
  name: string
  location: string
  size: number | ''
  areaUnit: FarmAreaUnit
  soilType: string
  mainCrops: string
  description: string
  farmImage: File | null
  newDocumentType: FarmDocumentType
  newDocument: File | null
}

const EMPTY_FARM_FORM: FarmFormValues = {
  name: '',
  location: '',
  size: '',
  areaUnit: 'm2',
  soilType: '',
  mainCrops: '',
  description: '',
  farmImage: null,
  newDocumentType: 'farm_license',
  newDocument: null,
}

const DOCUMENT_TYPE_KEYS: Record<FarmDocumentType, string> = {
  ownership_deed: 'accountSettings.farm.documentTypes.ownershipDeed',
  farm_license: 'accountSettings.farm.documentTypes.farmLicense',
  soil_analysis: 'accountSettings.farm.documentTypes.soilAnalysis',
}

const SOIL_TYPE_OPTIONS = [
  { value: 'clay-loam', labelKey: 'accountSettings.farm.soilTypes.clayLoam' },
  { value: 'sandy-loam', labelKey: 'accountSettings.farm.soilTypes.sandyLoam' },
  { value: 'loam', labelKey: 'accountSettings.farm.soilTypes.loam' },
  { value: 'silt', labelKey: 'accountSettings.farm.soilTypes.silt' },
  { value: 'sandy', labelKey: 'accountSettings.farm.soilTypes.sandy' },
  { value: 'clay', labelKey: 'accountSettings.farm.soilTypes.clay' },
]

const AREA_UNIT_OPTIONS = [
  { value: 'm2', labelKey: 'accountSettings.farm.areaUnits.m2' },
  { value: 'acre', labelKey: 'accountSettings.farm.areaUnits.acre' },
] as const

function toFormValues(farm: Farm): FarmFormValues {
  return {
    name: farm.name,
    location: farm.location,
    size: farm.size,
    areaUnit: farm.areaUnit,
    soilType: farm.soilType,
    mainCrops: farm.mainCrops.join(', '),
    description: farm.description ?? '',
    farmImage: null,
    newDocumentType: 'farm_license',
    newDocument: null,
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read the selected file'))
    }
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the selected file'))
    reader.readAsDataURL(file)
  })
}

function formatDate(value: string, language: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  const locale = language.startsWith('ar') ? 'ar-EG' : 'en-US'
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(date)
}

export function FarmInformationTab() {
  const { t, i18n } = useTranslation()
  const {
    selectedFarm,
    loading: farmsLoading,
    error: farmsError,
    registerFarmSwitchGuard,
  } = useFarmContext()
  const farmId = selectedFarm?.id ?? null
  const [farm, setFarm] = useState<Farm | null>(null)
  const [loadErrorFarmId, setLoadErrorFarmId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const {
    control,
    getValues,
    reset,
    setError,
    clearErrors,
    formState: { errors, isDirty },
  } = useForm<FarmFormValues>({ defaultValues: EMPTY_FARM_FORM })
  const isDirtyRef = useRef(isDirty)
  const isSavingRef = useRef(isSaving)
  const currentFarm = farm?.id === farmId ? farm : null
  const isLoading = farmsLoading || (
    farmId !== null && currentFarm === null && loadErrorFarmId !== farmId
  )

  useEffect(() => {
    isDirtyRef.current = isDirty
    isSavingRef.current = isSaving
  }, [isDirty, isSaving])

  useEffect(() => registerFarmSwitchGuard(() => {
    if (isSavingRef.current) {
      setStatus({ kind: 'error', message: t('accountSettings.farm.saveInProgress') })
      return false
    }
    return !isDirtyRef.current || window.confirm(t('accountSettings.farm.discardChanges'))
  }), [registerFarmSwitchGuard, t])

  useEffect(() => {
    if (!farmId) return
    let active = true

    const loadFarm = async () => {
      try {
        const farmInfo = await getFarmInformation(farmId)
        if (!active) return
        setFarm(farmInfo)
        setLoadErrorFarmId(null)
        reset(toFormValues(farmInfo))
        clearErrors()
        setStatus(null)
      } catch {
        if (active) setLoadErrorFarmId(farmId)
      }
    }

    void loadFarm()
    return () => {
      active = false
    }
  }, [clearErrors, farmId, reset])

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!currentFarm) return
    setStatus(null)

    const values = getValues()
    if (values.size === '' || !Number.isFinite(values.size) || values.size <= 0) {
      setError('size', { type: 'validate', message: t('accountSettings.farm.invalidSize') })
      return
    }

    setIsSaving(true)
    try {
      const imageUrl = values.farmImage
        ? await readFileAsDataUrl(values.farmImage)
        : currentFarm.imageUrl
      const newDocument = values.newDocument
        ? {
          id: `${currentFarm.id}-doc-${Date.now()}`,
          type: values.newDocumentType,
          name: values.newDocument.name,
          uploadedAt: new Date().toISOString(),
          fileUrl: await readFileAsDataUrl(values.newDocument),
        }
        : null
      const updateData: FarmInformationData = {
        name: values.name.trim(),
        location: values.location.trim(),
        size: values.size,
        areaUnit: values.areaUnit,
        soilType: values.soilType,
        mainCrops: values.mainCrops.split(',').map((crop) => crop.trim()).filter(Boolean),
        description: values.description.trim() || undefined,
        imageUrl,
        documents: newDocument
          ? [...currentFarm.documents, newDocument]
          : currentFarm.documents,
        insuranceSummary: currentFarm.insuranceSummary,
      }
      const updatedFarm = await updateFarmInformation(currentFarm.id, updateData)
      setFarm(updatedFarm)
      reset(toFormValues(updatedFarm))
      setStatus({ kind: 'success', message: t('accountSettings.farm.saved') })
    } catch {
      setStatus({ kind: 'error', message: t('accountSettings.messages.saveError') })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (!currentFarm) return
    reset(toFormValues(currentFarm))
    clearErrors()
    setStatus(null)
  }

  const soilOptions = SOIL_TYPE_OPTIONS.map(({ value, labelKey }) => ({
    value,
    label: t(labelKey),
  }))
  const areaUnitOptions = AREA_UNIT_OPTIONS.map(({ value, labelKey }) => ({
    value,
    label: t(labelKey),
  }))
  const documentTypeOptions = Object.entries(DOCUMENT_TYPE_KEYS).map(([value, labelKey]) => ({
    value,
    label: t(labelKey),
  }))
  const language = i18n.resolvedLanguage ?? i18n.language

  if (isLoading) {
    return <p className="account-form__message" role="status">{t('accountSettings.farm.loading')}</p>
  }

  if (farmId && loadErrorFarmId === farmId) {
    return <p className="account-form__message account-form__message--error" role="alert">{t('accountSettings.messages.loadError')}</p>
  }

  if (!farmId || !currentFarm) {
    const message = farmsError !== null
      ? t('accountSettings.messages.loadError')
      : t('accountSettings.farm.noSelectedFarm')
    return <p className="account-form__message" role={farmsError !== null ? 'alert' : 'status'}>{message}</p>
  }

  return (
    <form className="account-form" onSubmit={handleSave} dir={isRtl ? 'rtl' : 'ltr'}>
      <section className="account-form__section" aria-labelledby="account-farm-basic-heading">
        <h3 id="account-farm-basic-heading">{t('accountSettings.farm.basicInformation')}</h3>
        <div className="account-form__grid">
          <Controller
            name="name"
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
                label={t('accountSettings.farm.farmName')}
                required
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="location"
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
                label={t('accountSettings.farm.farmLocation')}
                required
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="size"
            control={control}
            render={({ field }) => (
              <TextField
                name={field.name}
                type="number"
                min={0.01}
                step="any"
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event.currentTarget.value === '' ? '' : Number(event.currentTarget.value))
                  clearErrors('size')
                  setStatus(null)
                }}
                label={t('accountSettings.farm.farmSize')}
                required
                error={errors.size?.message}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="areaUnit"
            control={control}
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.farm.areaUnit')}
                options={areaUnitOptions}
                required
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="soilType"
            control={control}
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.farm.soilType')}
                options={soilOptions}
                placeholder={t('accountSettings.farm.selectSoilType')}
                required
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <Controller
            name="mainCrops"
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
                label={t('accountSettings.farm.mainCrops')}
                helperText={t('accountSettings.farm.mainCropsHelper')}
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
        </div>
      </section>

      <section className="account-form__section" aria-labelledby="account-farm-additional-heading">
        <h3 id="account-farm-additional-heading">{t('accountSettings.farm.additionalInformation')}</h3>
        <div className="account-form__grid">
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <div className="pg-form-field account-form__field--full">
                <label className="pg-form-label" htmlFor="account-farm-description">
                  {t('accountSettings.farm.farmDescription')}
                </label>
                <textarea
                  {...field}
                  id="account-farm-description"
                  className="account-form__textarea"
                  rows={4}
                  dir={isRtl ? 'rtl' : 'ltr'}
                  onChange={(event) => {
                    field.onChange(event)
                    setStatus(null)
                  }}
                />
              </div>
            )}
          />
          <div className="account-form__field--full">
            {currentFarm.imageUrl && (
              <img
                className="account-farm__current-image"
                src={currentFarm.imageUrl}
                alt={t('accountSettings.farm.currentImage')}
              />
            )}
            {!currentFarm.imageUrl && <p>{t('accountSettings.farm.noImage')}</p>}
            <Controller
              name="farmImage"
              control={control}
              render={({ field }) => (
                <FileUpload
                  label={t('accountSettings.farm.farmImage')}
                  helperText={t('accountSettings.farm.farmImageHelper')}
                  file={field.value}
                  onFileChange={(file) => {
                    field.onChange(file)
                    setStatus(null)
                  }}
                  accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                  acceptedTypesLabel={t('accountSettings.farm.imageAcceptedTypes')}
                  maxSizeBytes={5 * 1024 * 1024}
                  maxSizeLabel={t('accountSettings.farm.imageMaxSize')}
                  dropPrompt={t('accountSettings.farm.imageDropPrompt')}
                  browseLabel={t('accountSettings.farm.browse')}
                  replaceLabel={t('accountSettings.farm.replaceImage')}
                  removeLabel={t('accountSettings.farm.removeImage')}
                  invalidTypeMessage={t('accountSettings.farm.invalidImageType')}
                  fileTooLargeMessage={t('accountSettings.farm.imageTooLarge')}
                  dir={isRtl ? 'rtl' : 'ltr'}
                />
              )}
            />
          </div>
        </div>
      </section>

      <section className="account-form__section" aria-labelledby="account-farm-documents-heading">
        <h3 id="account-farm-documents-heading">{t('accountSettings.farm.documents')}</h3>
        {currentFarm.documents.length > 0 ? (
          <ul className="account-farm__document-list">
            {currentFarm.documents.map((document) => (
              <li className="account-farm__document" key={document.id}>
                <div className="account-farm__document-info">
                  <span className="account-farm__document-type">{t(DOCUMENT_TYPE_KEYS[document.type])}</span>
                  <strong className="account-farm__document-name">{document.name}</strong>
                  <span className="account-farm__document-date">
                    {t('accountSettings.farm.uploadedAt')}: {formatDate(document.uploadedAt, language)}
                  </span>
                </div>
                <div className="account-farm__document-actions">
                  <a href={document.fileUrl} target="_blank" rel="noreferrer">
                    {t('accountSettings.farm.viewDocument')}
                  </a>
                  <a href={document.fileUrl} download={document.name}>
                    {t('accountSettings.farm.downloadDocument')}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('accountSettings.farm.noDocuments')}</p>
        )}

        <div className="account-form__grid">
          <Controller
            name="newDocumentType"
            control={control}
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event)
                  setStatus(null)
                }}
                label={t('accountSettings.farm.documentType')}
                options={documentTypeOptions}
                required
                dir={isRtl ? 'rtl' : 'ltr'}
              />
            )}
          />
          <div className="account-form__field--full">
            <Controller
              name="newDocument"
              control={control}
              render={({ field }) => (
                <FileUpload
                  label={t('accountSettings.farm.uploadDocument')}
                  helperText={t('accountSettings.farm.documentHelper')}
                  file={field.value}
                  onFileChange={(file) => {
                    field.onChange(file)
                    setStatus(null)
                  }}
                  accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
                  acceptedTypesLabel={t('accountSettings.farm.documentAcceptedTypes')}
                  maxSizeBytes={10 * 1024 * 1024}
                  maxSizeLabel={t('accountSettings.farm.documentMaxSize')}
                  dropPrompt={t('accountSettings.farm.documentDropPrompt')}
                  browseLabel={t('accountSettings.farm.browse')}
                  replaceLabel={t('accountSettings.farm.replaceDocument')}
                  removeLabel={t('accountSettings.farm.removeDocument')}
                  invalidTypeMessage={t('accountSettings.farm.invalidDocumentType')}
                  fileTooLargeMessage={t('accountSettings.farm.documentTooLarge')}
                  dir={isRtl ? 'rtl' : 'ltr'}
                />
              )}
            />
          </div>
        </div>
      </section>

      <section className="account-form__section" aria-labelledby="account-farm-insurance-heading">
        <h3 id="account-farm-insurance-heading">{t('accountSettings.farm.insuranceSummary')}</h3>
        {currentFarm.insuranceSummary ? (
          <div className="account-farm__insurance">
            <div className="account-farm__insurance-header">
              <div className="account-farm__insurance-policy">
                <span>{t('accountSettings.farm.policyNumber')}</span>
                <strong>{currentFarm.insuranceSummary.policyNumber}</strong>
              </div>
              <span className={`account-farm__insurance-status account-farm__insurance-status--${currentFarm.insuranceSummary.status}`}>
                {t(`accountSettings.farm.insuranceStatus.${currentFarm.insuranceSummary.status}`)}
              </span>
            </div>
            <div className="account-farm__insurance-details">
              <span>{t('accountSettings.farm.expiresAt')}</span>
              <time dateTime={currentFarm.insuranceSummary.expiresAt}>
                {formatDate(currentFarm.insuranceSummary.expiresAt, language)}
              </time>
            </div>
            <Link className="pg-form-button" to="/app/account/policies">
              {t('accountSettings.farm.viewPolicyClaim')}
            </Link>
          </div>
        ) : (
          <p>{t('accountSettings.farm.noInsurance')}</p>
        )}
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
