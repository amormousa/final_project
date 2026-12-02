import { NavLink, Navigate, useLocation, useOutletContext } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../../app/providers/useAuth'
import { getAccountTabsForRole } from '../accountSettingsTabs'
import { BusinessInformationTab } from './BusinessInformationTab'
import { FarmInformationTab } from './FarmInformationTab'
import { NotificationPreferencesTab } from './NotificationPreferencesTab'
import { PreferencesTab } from './PreferencesTab'
import { ProfileInformationTab } from './ProfileInformationTab'
import { PrivacyTab } from './PrivacyTab'
import { SecurityTab } from './SecurityTab'
import './AccountSettingsPage.css'

interface AccountLayoutContext {
  dark: boolean
  onDarkChange: (dark: boolean) => void
}

export function AccountSettingsPage() {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const { dark, onDarkChange } = useOutletContext<AccountLayoutContext>()
  const { role } = useAuth()
  const tabs = getAccountTabsForRole(role)
  const activeTab = tabs.find((tab) => pathname.endsWith(`/account/${tab.id}`))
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
          {tabs.map((tab) => (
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
        {activeTab.id === 'profile' ? (
          <ProfileInformationTab />
        ) : activeTab.id === 'business' ? (
          <BusinessInformationTab />
        ) : activeTab.id === 'farm' ? (
          <FarmInformationTab />
        ) : activeTab.id === 'security' ? (
          <SecurityTab />
        ) : activeTab.id === 'notifications' ? (
          <NotificationPreferencesTab />
        ) : activeTab.id === 'preferences' ? (
          <PreferencesTab dark={dark} onDarkChange={onDarkChange} />
        ) : activeTab.id === 'privacy' ? (
          <PrivacyTab />
        ) : (
          null
        )}
      </section>
    </div>
  )
}

export default AccountSettingsPage
