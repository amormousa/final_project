import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Toggle } from '../../../components/forms'
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from '../services/account.service'
import type {
  NotificationPreferenceKey,
  NotificationPreferencesData,
} from '../types/account.types'

const NOTIFICATION_GROUPS: {
  titleKey: string
  items: { key: NotificationPreferenceKey; labelKey: string }[]
}[] = [
  {
    titleKey: 'accountSettings.notificationPreferences.farmAlerts',
    items: [
      { key: 'irrigation', labelKey: 'accountSettings.notificationPreferences.irrigation' },
      { key: 'soilMoisture', labelKey: 'accountSettings.notificationPreferences.soilMoisture' },
      { key: 'weather', labelKey: 'accountSettings.notificationPreferences.weather' },
      { key: 'deviceSensor', labelKey: 'accountSettings.notificationPreferences.deviceSensor' },
    ],
  },
  {
    titleKey: 'accountSettings.notificationPreferences.accountNotifications',
    items: [
      { key: 'security', labelKey: 'accountSettings.notificationPreferences.security' },
      { key: 'teamActivity', labelKey: 'accountSettings.notificationPreferences.teamActivity' },
      { key: 'systemUpdates', labelKey: 'accountSettings.notificationPreferences.systemUpdates' },
    ],
  },
]

export function NotificationPreferencesTab() {
  const { t, i18n } = useTranslation()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const [preferences, setPreferences] = useState<NotificationPreferencesData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    let active = true

    const loadPreferences = async () => {
      try {
        const loadedPreferences = await getNotificationPreferences()
        if (active) setPreferences(loadedPreferences)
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
  }, [])

  const handleChange = (
    key: NotificationPreferenceKey,
    channel: 'inApp' | 'email',
    checked: boolean,
  ) => {
    setPreferences((current) => current
      ? { ...current, [key]: { ...current[key], [channel]: checked } }
      : current)
    setStatus(null)
  }

  const handleSave = async () => {
    if (!preferences) return
    setIsSaving(true)
    setStatus(null)
    try {
      const savedPreferences = await updateNotificationPreferences(preferences)
      setPreferences(savedPreferences)
      setStatus({
        kind: 'success',
        message: t('accountSettings.notificationPreferences.saved'),
      })
    } catch {
      setStatus({ kind: 'error', message: t('accountSettings.messages.saveError') })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <p className="account-form__message" role="status">{t('accountSettings.messages.loading')}</p>
  }

  if (loadError || !preferences) {
    return <p className="account-form__message account-form__message--error" role="alert">{t('accountSettings.messages.loadError')}</p>
  }

  return (
    <div className="account-form account-notifications" dir={isRtl ? 'rtl' : 'ltr'}>
      <table className="account-notifications__table">
        <thead>
          <tr>
            <th scope="col">{t('accountSettings.notificationPreferences.notificationType')}</th>
            <th scope="col">{t('accountSettings.notificationPreferences.inApp')}</th>
            <th scope="col">{t('accountSettings.notificationPreferences.email')}</th>
          </tr>
        </thead>
        {NOTIFICATION_GROUPS.map((group) => (
          <tbody key={group.titleKey}>
            <tr className="account-notifications__group">
              <th colSpan={3} scope="colgroup">{t(group.titleKey)}</th>
            </tr>
            {group.items.map((item) => (
              <tr className="account-notifications__row" key={item.key}>
                <th scope="row">{t(item.labelKey)}</th>
                <td>
                  <Toggle
                    label=""
                    aria-label={t('accountSettings.notificationPreferences.channelAriaLabel', {
                      alert: t(item.labelKey),
                      channel: t('accountSettings.notificationPreferences.inApp'),
                    })}
                    checked={preferences[item.key].inApp}
                    onChange={(checked) => handleChange(item.key, 'inApp', checked)}
                    disabled={isSaving}
                  />
                </td>
                <td>
                  <Toggle
                    label=""
                    aria-label={t('accountSettings.notificationPreferences.channelAriaLabel', {
                      alert: t(item.labelKey),
                      channel: t('accountSettings.notificationPreferences.email'),
                    })}
                    checked={preferences[item.key].email}
                    onChange={(checked) => handleChange(item.key, 'email', checked)}
                    disabled={isSaving}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>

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
        <button className="pg-form-button" type="button" disabled={isSaving} onClick={() => void handleSave()}>
          {t('accountSettings.notificationPreferences.savePreferences')}
        </button>
      </div>
    </div>
  )
}
