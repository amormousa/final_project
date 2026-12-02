import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { TextField, Toggle } from '../../../components/forms'
import {
  endSession,
  getActiveSessions,
  getSecuritySettings,
  toggleTwoFactor,
  updatePassword,
} from '../services/account.service'
import type { ActiveSession, PasswordUpdateData, SecuritySettingsData } from '../types/account.types'
import { createPasswordChangeSchema } from '../utils/account.validation'

type PasswordField = keyof PasswordUpdateData | 'confirmPassword'
type PasswordValues = Record<PasswordField, string>
type PasswordErrors = Partial<Record<PasswordField, string>>
type PasswordVisibility = Record<PasswordField, boolean>

const EMPTY_PASSWORDS: PasswordValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

const PASSWORD_LABEL_KEYS: Record<PasswordField, string> = {
  currentPassword: 'accountSettings.security.currentPassword',
  newPassword: 'accountSettings.security.newPassword',
  confirmPassword: 'accountSettings.security.confirmNewPassword',
}

const PASSWORD_FIELDS: PasswordField[] = ['currentPassword', 'newPassword', 'confirmPassword']

function formatSessionDate(value: string, language: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const locale = language.startsWith('ar') ? 'ar-EG' : 'en-US'
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function SecurityTab() {
  const { t, i18n } = useTranslation()
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')
  const [securitySettings, setSecuritySettings] = useState<SecuritySettingsData | null>(null)
  const [sessions, setSessions] = useState<ActiveSession[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [isTogglingTwoFactor, setIsTogglingTwoFactor] = useState(false)
  const [endingSessionId, setEndingSessionId] = useState<string | null>(null)
  const [passwords, setPasswords] = useState<PasswordValues>(EMPTY_PASSWORDS)
  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({})
  const [passwordVisibility, setPasswordVisibility] = useState<PasswordVisibility>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  })
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    let active = true

    const loadSettings = async () => {
      try {
        const [settings, activeSessions] = await Promise.all([
          getSecuritySettings(),
          getActiveSessions(),
        ])
        if (!active) return
        setSecuritySettings(settings)
        setSessions(activeSessions)
      } catch {
        if (active) setLoadError(true)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadSettings()
    return () => {
      active = false
    }
  }, [])

  const handlePasswordChange = (field: PasswordField, value: string) => {
    setPasswords((current) => ({ ...current, [field]: value }))
    setPasswordErrors((current) => {
      const next = { ...current, [field]: undefined }
      if (field === 'newPassword' || field === 'confirmPassword') next.confirmPassword = undefined
      return next
    })
    setStatus(null)
  }

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus(null)
    setPasswordErrors({})
    const schema = createPasswordChangeSchema({
      required: t('accountSettings.messages.required'),
      passwordMismatch: t('accountSettings.security.passwordMismatch'),
    })
    const result = schema.safeParse(passwords)

    if (!result.success) {
      const nextErrors: PasswordErrors = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0]
        if (
          field === 'currentPassword'
          || field === 'newPassword'
          || field === 'confirmPassword'
        ) {
          nextErrors[field] = issue.message
        }
      }
      setPasswordErrors(nextErrors)
      return
    }

    setIsUpdatingPassword(true)
    try {
      await updatePassword({
        currentPassword: result.data.currentPassword,
        newPassword: result.data.newPassword,
      })
      setPasswords(EMPTY_PASSWORDS)
      setPasswordVisibility({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
      })
      setStatus({ kind: 'success', message: t('accountSettings.security.passwordUpdated') })
    } catch {
      setStatus({ kind: 'error', message: t('accountSettings.messages.saveError') })
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  const handleToggleTwoFactor = async (enabled: boolean) => {
    if (!securitySettings || enabled === securitySettings.twoFactorEnabled) return
    setIsTogglingTwoFactor(true)
    setStatus(null)
    try {
      const updatedSettings = await toggleTwoFactor()
      setSecuritySettings(updatedSettings)
      setStatus({
        kind: 'success',
        message: t(updatedSettings.twoFactorEnabled
          ? 'accountSettings.security.twoFactorEnabled'
          : 'accountSettings.security.twoFactorDisabled'),
      })
    } catch {
      setStatus({ kind: 'error', message: t('accountSettings.messages.saveError') })
    } finally {
      setIsTogglingTwoFactor(false)
    }
  }

  const handleEndSession = async (session: ActiveSession) => {
    const confirmed = window.confirm(t('accountSettings.security.confirmEndSession', {
      device: session.device,
    }))
    if (!confirmed) return

    setEndingSessionId(session.id)
    setStatus(null)
    try {
      await endSession(session.id)
      setSessions((current) => current.filter((item) => item.id !== session.id))
      setStatus({ kind: 'success', message: t('accountSettings.security.sessionEnded') })
    } catch {
      setStatus({ kind: 'error', message: t('accountSettings.security.sessionEndError') })
    } finally {
      setEndingSessionId(null)
    }
  }

  const togglePasswordVisibility = (field: PasswordField) => {
    setPasswordVisibility((current) => ({ ...current, [field]: !current[field] }))
  }

  if (isLoading) {
    return <p className="account-form__message" role="status">{t('accountSettings.security.loading')}</p>
  }

  if (loadError || !securitySettings) {
    return <p className="account-form__message account-form__message--error" role="alert">{t('accountSettings.messages.loadError')}</p>
  }

  const language = i18n.resolvedLanguage ?? i18n.language

  return (
    <div className="account-form account-security" dir={isRtl ? 'rtl' : 'ltr'}>
      <section className="account-form__section" aria-labelledby="account-security-password-heading">
        <h3 id="account-security-password-heading">{t('accountSettings.security.changePassword')}</h3>
        <form className="account-security__password-grid" noValidate onSubmit={handlePasswordSubmit}>
          {PASSWORD_FIELDS.map((field) => (
            <div className="account-security__password-field" key={field}>
              <TextField
                type={passwordVisibility[field] ? 'text' : 'password'}
                value={passwords[field]}
                onChange={(event) => handlePasswordChange(field, event.currentTarget.value)}
                label={t(PASSWORD_LABEL_KEYS[field])}
                required
                error={passwordErrors[field]}
                dir={isRtl ? 'rtl' : 'ltr'}
                autoComplete={field === 'currentPassword' ? 'current-password' : 'new-password'}
              />
              <button
                className="account-form__text-button"
                type="button"
                aria-pressed={passwordVisibility[field]}
                onClick={() => togglePasswordVisibility(field)}
              >
                {t(
                  passwordVisibility[field]
                    ? 'accountSettings.security.hidePassword'
                    : 'accountSettings.security.showPassword',
                  { field: t(PASSWORD_LABEL_KEYS[field]) },
                )}
              </button>
            </div>
          ))}
          <div className="account-form__field--full account-security__password-actions">
            <button className="pg-form-button" type="submit" disabled={isUpdatingPassword}>
              {t('accountSettings.security.updatePassword')}
            </button>
          </div>
        </form>
      </section>

      <section className="account-form__section" aria-labelledby="account-security-two-factor-heading">
        <div className="account-security__section-header">
          <div>
            <h3 id="account-security-two-factor-heading">{t('accountSettings.security.twoFactorHeading')}</h3>
            <p>{t('accountSettings.security.twoFactorDescription')}</p>
          </div>
          <span className={`account-security__status account-security__status--${securitySettings.twoFactorEnabled ? 'on' : 'off'}`}>
            {t(securitySettings.twoFactorEnabled
              ? 'accountSettings.security.twoFactorOn'
              : 'accountSettings.security.twoFactorOff')}
          </span>
        </div>
        <div className="account-security__toggle-card">
          <Toggle
            label={t('accountSettings.security.twoFactorToggle')}
            helperText={t('accountSettings.security.twoFactorHelper')}
            checked={securitySettings.twoFactorEnabled}
            onChange={(enabled) => void handleToggleTwoFactor(enabled)}
            disabled={isTogglingTwoFactor}
            dir={isRtl ? 'rtl' : 'ltr'}
          />
        </div>
      </section>

      <section className="account-form__section" aria-labelledby="account-security-sessions-heading">
        <h3 id="account-security-sessions-heading">{t('accountSettings.security.activeSessions')}</h3>
        {sessions.length > 0 ? (
          <ul className="account-security__sessions">
            {sessions.map((session) => (
              <li className="account-security__session" key={session.id}>
                <div className="account-security__session-device">
                  <span>{t('accountSettings.security.device')}</span>
                  <strong>{session.device}</strong>
                  {session.isCurrentDevice && (
                    <span className="account-security__current-device">
                      {t('accountSettings.security.thisDevice')}
                    </span>
                  )}
                </div>
                <div className="account-security__session-detail">
                  <span>{t('accountSettings.security.browser')}</span>
                  <strong>{session.browser}</strong>
                </div>
                <div className="account-security__session-detail">
                  <span>{t('accountSettings.security.location')}</span>
                  <strong>{session.location}</strong>
                </div>
                <div className="account-security__session-detail">
                  <span>{t('accountSettings.security.lastActivity')}</span>
                  <time dateTime={session.lastActivity}>
                    {formatSessionDate(session.lastActivity, language)}
                  </time>
                </div>
                <button
                  className="pg-form-button pg-form-button--secondary"
                  type="button"
                  disabled={endingSessionId === session.id}
                  onClick={() => void handleEndSession(session)}
                >
                  {t('accountSettings.security.endSession')}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('accountSettings.security.noActiveSessions')}</p>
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
    </div>
  )
}
