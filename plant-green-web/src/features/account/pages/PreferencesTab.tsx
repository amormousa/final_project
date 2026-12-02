import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageToggle } from '../../sidebar/components/LanguageToggle'
import { NightModeToggle } from '../../sidebar/components/NightModeToggle'
import type { RailHandlers } from '../../sidebar/types'
import { Select } from '../../../components/forms'
import { setLanguage } from '../../../i18n'
import type { Language } from '../../../i18n'
import { useFarmContext } from '../../header/hooks/useFarmContext'
import {
  getUserPreferences,
  updateUserPreferences,
} from '../services/account.service'
import type { UserPreferencesData } from '../types/account.types'

interface PreferencesTabProps {
  dark: boolean
  onDarkChange: (dark: boolean) => void
}

const NO_RAIL_HANDLERS: RailHandlers = {
  onMouseEnter: () => undefined,
  onMouseLeave: () => undefined,
  onFocus: () => undefined,
  onBlur: () => undefined,
  onClick: () => undefined,
}

export function PreferencesTab({ dark, onDarkChange }: PreferencesTabProps) {
  const { t, i18n } = useTranslation()
  const {
    farms,
    selectedFarm,
    selectFarm,
    loading: farmsLoading,
    error: farmsError,
  } = useFarmContext()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const language: Language = i18n.resolvedLanguage?.startsWith('ar') ? 'ar' : 'en'
  const [defaultFarmId, setDefaultFarmId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; key: string } | null>(null)

  useEffect(() => {
    if (farmsLoading) return undefined

    let active = true
    const loadPreferences = async () => {
      try {
        if (farmsError !== null) throw new Error('Farm list is unavailable')
        const preferences = await getUserPreferences()
        if (active) {
          const currentFarmId = farms.some((farm) => farm.id === selectedFarm?.id)
            ? selectedFarm?.id
            : preferences.defaultFarmId
          setDefaultFarmId(currentFarmId ?? '')
        }
      } catch {
        if (active) setLoadError(true)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadPreferences()
    return () => {
      active = false
    }
  }, [farms, farmsError, farmsLoading, selectedFarm?.id])

  const toggleLanguage = useCallback(() => {
    const nextLanguage: Language = language === 'ar' ? 'en' : 'ar'
    setStatus(null)
    setLanguage(nextLanguage)
  }, [language])

  const handleDefaultFarmChange = async (farmId: string) => {
    if (!farmId || isSaving) return
    const previousFarmId = selectedFarm?.id ?? defaultFarmId
    setIsSaving(true)
    setStatus(null)
    try {
      const preferences: UserPreferencesData = await updateUserPreferences({ defaultFarmId: farmId })
      selectFarm(preferences.defaultFarmId)
      setDefaultFarmId(preferences.defaultFarmId)
      setStatus({ kind: 'success', key: 'accountSettings.preferences.defaultFarmSaved' })
    } catch {
      setDefaultFarmId(previousFarmId)
      setStatus({ kind: 'error', key: 'accountSettings.messages.saveError' })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <p className="account-form__message" role="status">{t('accountSettings.messages.loading')}</p>
  }

  if (loadError) {
    return <p className="account-form__message account-form__message--error" role="alert">{t('accountSettings.messages.loadError')}</p>
  }

  return (
    <div className="account-form account-preferences" dir={isRtl ? 'rtl' : 'ltr'}>
      <section className="account-form__section">
        <h3>{t('accountSettings.preferences.languageHeading')}</h3>
        <div className="account-preferences__row">
          <div className="account-preferences__details">
            <strong>{t('header.user.language')}</strong>
            <span>{t('accountSettings.preferences.currentLanguage')}</span>
          </div>
          <div className="account-preferences__control">
            <span className="account-preferences__value">
              {t(language === 'ar' ? 'sidebar.arabic' : 'sidebar.english')}
            </span>
            <LanguageToggle
              label={t('header.user.language')}
              ariaLabel={t('header.user.language')}
              collapsed={false}
              selected={false}
              handlers={NO_RAIL_HANDLERS}
              onToggle={toggleLanguage}
            />
          </div>
        </div>
      </section>

      <section className="account-form__section">
        <h3>{t('accountSettings.preferences.appearanceHeading')}</h3>
        <div className="account-preferences__row">
          <div className="account-preferences__details">
            <strong>{t('header.user.nightMode')}</strong>
            <span>{t('accountSettings.preferences.appearanceHelper')}</span>
          </div>
          <div className="account-preferences__control">
            <span className="account-preferences__value" aria-live="polite">
              {t(dark ? 'accountSettings.preferences.darkMode' : 'accountSettings.preferences.lightMode')}
            </span>
            <NightModeToggle
              label={t('header.user.nightMode')}
              ariaLabel={t('header.user.nightMode')}
              collapsed={false}
              dark={dark}
              selected={false}
              handlers={NO_RAIL_HANDLERS}
              onChange={() => onDarkChange(!dark)}
            />
          </div>
        </div>
      </section>

      <section className="account-form__section">
        <h3>{t('accountSettings.preferences.otherPreferencesHeading')}</h3>
        <div className="account-preferences__farm">
          <Select
            label={t('accountSettings.preferences.defaultFarm')}
            placeholder={t('accountSettings.preferences.selectDefaultFarm')}
            options={farms.map((farm) => ({ value: farm.id, label: t(farm.nameKey) }))}
            value={defaultFarmId}
            onChange={(event) => void handleDefaultFarmChange(event.currentTarget.value)}
            disabled={farmsLoading || isSaving || farms.length === 0}
            helperText={t('accountSettings.preferences.defaultFarmHelper')}
          />
        </div>
      </section>

      {status && (
        <p
          className={`account-form__message account-form__message--${status.kind}`}
          role={status.kind === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {t(status.key)}
        </p>
      )}
    </div>
  )
}
