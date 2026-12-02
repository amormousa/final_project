import { createInstance } from 'i18next'
import { initReactI18next, I18nextProvider } from 'react-i18next'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { AuthContext, type AuthContextValue } from '../../../app/providers/AuthContext'
import ar from '../../../i18n/locales/ar'
import en from '../../../i18n/locales/en'
import { AccountSettingsPage } from '../pages/AccountSettingsPage'

const testI18n = createInstance()
beforeAll(async () => {
  await testI18n.use(initReactI18next).init({
    lng: 'en',
    resources: { en: { translation: en }, ar: { translation: ar } },
    interpolation: { escapeValue: false },
  })
})

function renderAccountSettings(role: AuthContextValue['role']) {
  const authValue: AuthContextValue = {
    isAuthenticated: role !== null,
    role,
    permissions: [],
    setSession: () => undefined,
    clearSession: () => undefined,
  }

  return renderToStaticMarkup(
    <I18nextProvider i18n={testI18n}>
      <MemoryRouter initialEntries={['/app/account/profile']}>
        <AuthContext.Provider value={authValue}>
          <Routes>
            <Route
              path="/app/account"
              element={<Outlet context={{ dark: false, onDarkChange: () => undefined }} />}
            >
              <Route path="profile" element={<AccountSettingsPage />} />
            </Route>
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    </I18nextProvider>,
  )
}

describe('AccountSettingsPage business tab visibility', () => {
  it('does not render the Business Information tab for an owner', () => {
    expect(renderAccountSettings('owner')).not.toContain('href="/app/account/business"')
  })

  it('renders the Business Information tab for a business role', () => {
    expect(renderAccountSettings('business')).toContain('href="/app/account/business"')
  })
})
