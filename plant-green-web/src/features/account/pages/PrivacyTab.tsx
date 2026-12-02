import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Toggle } from '../../../components/forms'
import {
  getPrivacySettings,
  requestAccountDeletion,
  requestDataExport,
  updatePrivacySettings,
} from '../services/account.service'
import type { PrivacySettingsData } from '../types/account.types'

type PrivacyAction = 'export' | 'deletion' | null

export function PrivacyTab() {
  const { t, i18n } = useTranslation()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const [settings, setSettings] = useState<PrivacySettingsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [activeAction, setActiveAction] = useState<PrivacyAction>(null)
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; key: string } | null>(null)

  useEffect(() => {
    let active = true

    const loadPrivacySettings = async () => {
      try {
        const loadedSettings = await getPrivacySettings()
        if (active) setSettings(loadedSettings)
      } catch {
        if (active) setLoadError(true)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadPrivacySettings()
    return () => {
      active = false
    }
  }, [])

  const handleSharingChange = async (shareMinimumDataWithAI: boolean) => {
    if (!settings || isSaving) return
    const previousSettings = settings
    setSettings({ shareMinimumDataWithAI })
    setIsSaving(true)
    setStatus(null)
    try {
      const updatedSettings = await updatePrivacySettings({ shareMinimumDataWithAI })
      setSettings(updatedSettings)
      setStatus({ kind: 'success', key: 'accountSettings.privacy.aiSharingSaved' })
    } catch {
      setSettings(previousSettings)
      setStatus({ kind: 'error', key: 'accountSettings.messages.saveError' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDataExport = async () => {
    if (activeAction) return
    setActiveAction('export')
    setStatus(null)
    try {
      await requestDataExport()
      setStatus({ kind: 'success', key: 'accountSettings.privacy.exportRequested' })
    } catch {
      setStatus({ kind: 'error', key: 'accountSettings.privacy.exportError' })
    } finally {
      setActiveAction(null)
    }
  }

  const handleAccountDeletion = async () => {
    if (activeAction || !window.confirm(t('accountSettings.privacy.confirmDeletion'))) return
    setActiveAction('deletion')
    setStatus(null)
    try {
      await requestAccountDeletion()
      setStatus({ kind: 'success', key: 'accountSettings.privacy.deletionSubmitted' })
    } catch {
      setStatus({ kind: 'error', key: 'accountSettings.privacy.deletionError' })
    } finally {
      setActiveAction(null)
    }
  }

  if (isLoading) {
    return <p className="account-form__message" role="status">{t('accountSettings.privacy.loading')}</p>
  }

  if (loadError || !settings) {
    return <p className="account-form__message account-form__message--error" role="alert">{t('accountSettings.messages.loadError')}</p>
  }

  return (
    <div className="account-form account-privacy" dir={isRtl ? 'rtl' : 'ltr'}>
      <section className="account-form__section">
        <h3>{t('accountSettings.privacy.aiSharingHeading')}</h3>
        <Toggle
          label={t('accountSettings.privacy.shareMinimumDataWithAI')}
          helperText={t('accountSettings.privacy.aiSharingHelper')}
          checked={settings.shareMinimumDataWithAI}
          disabled={isSaving || activeAction !== null}
          onChange={(checked) => void handleSharingChange(checked)}
        />
      </section>

      <section className="account-form__section">
        <h3>{t('accountSettings.privacy.dataExportHeading')}</h3>
        <p>{t('accountSettings.privacy.dataExportDescription')}</p>
        <div className="account-form__actions">
          <button
            className="pg-form-button"
            type="button"
            disabled={activeAction !== null || isSaving}
            onClick={() => void handleDataExport()}
          >
            {t(activeAction === 'export' ? 'accountSettings.privacy.requestInProgress' : 'accountSettings.privacy.requestDataExport')}
          </button>
        </div>
      </section>

      <section className="account-form__section">
        <h3>{t('accountSettings.privacy.accountDeletionHeading')}</h3>
        <p>{t('accountSettings.privacy.accountDeletionDescription')}</p>
        <div className="account-form__actions">
          <button
            className="pg-form-button pg-form-button--secondary account-privacy__delete-button"
            type="button"
            disabled={activeAction !== null || isSaving}
            onClick={() => void handleAccountDeletion()}
          >
            {t(activeAction === 'deletion' ? 'accountSettings.privacy.requestInProgress' : 'accountSettings.privacy.requestDeletion')}
          </button>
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
