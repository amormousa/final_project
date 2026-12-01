import { NavLink, Navigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import './AccountSettingsPage.css'

const ACCOUNT_TABS = [
  { id: 'profile', labelKey: 'accountSettings.tabs.profile', placeholderKey: 'accountSettings.placeholders.profile' },
  { id: 'business', labelKey: 'accountSettings.tabs.business', placeholderKey: 'accountSettings.placeholders.business' },
  { id: 'farm', labelKey: 'accountSettings.tabs.farm', placeholderKey: 'accountSettings.placeholders.farm' },
  { id: 'security', labelKey: 'accountSettings.tabs.security', placeholderKey: 'accountSettings.placeholders.security' },
  { id: 'notifications', labelKey: 'accountSettings.tabs.notifications', placeholderKey: 'accountSettings.placeholders.notifications' },
  { id: 'preferences', labelKey: 'accountSettings.tabs.preferences', placeholderKey: 'accountSettings.placeholders.preferences' },
  { id: 'privacy', labelKey: 'accountSettings.tabs.privacy', placeholderKey: 'accountSettings.placeholders.privacy' },
] as const

export function AccountSettingsPage() {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const activeTab = ACCOUNT_TABS.find((tab) => pathname.endsWith(`/account/${tab.id}`))
  const isRtl = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar')

  if (!activeTab) return <Navigate to="/app/account/profile" replace />

  return (
    <div className="account-settings-page" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="account-settings-page__header">
        <h1>{t('accountSettings.title')}</h1>
        <p>{t('accountSettings.description')}</p>
      </header>

      <nav className="account-settings-tabs" aria-label={t('accountSettings.tabsLabel')}>
        <div className="account-settings-tabs__list">
          {ACCOUNT_TABS.map((tab) => (
            <NavLink
              key={tab.id}
              to={`/app/account/${tab.id}`}
              end
              className={({ isActive }) => (
                isActive
                  ? 'account-settings-tabs__link is-active'
                  : 'account-settings-tabs__link'
              )}
            >
              {t(tab.labelKey)}
            </NavLink>
          ))}
        </div>
      </nav>

      <section className="account-settings-page__panel" aria-labelledby="account-settings-active-tab">
        <h2 id="account-settings-active-tab">{t(activeTab.labelKey)}</h2>
        <p>{t(activeTab.placeholderKey)}</p>
      </section>
    </div>
  )
}

export default AccountSettingsPage
