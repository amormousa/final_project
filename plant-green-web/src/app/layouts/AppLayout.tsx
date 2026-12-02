import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router-dom'
import { PlantGreenSidebar } from '../../features/sidebar'
import { AppHeader, FarmProvider } from '../../features/header'
import { PrivateRoute } from '../../routes/PrivateRoute'
import './AppLayout.css'

export default function AppLayout() {
  const { t } = useTranslation()
  const [dark, setDark] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <PrivateRoute allowDevelopmentPreview>
      <div className="app-shell" data-dark={dark}>
        <a className="skip-link" href="#main-content">
          {t('common.skipToContent')}
        </a>
        <FarmProvider>
          <PlantGreenSidebar
            dark={dark}
            mobileOpen={sidebarOpen}
            onMobileOpenChange={setSidebarOpen}
          />
          <div className="app-content">
            <AppHeader
              dark={dark}
              onDarkChange={setDark}
              sidebarOpen={sidebarOpen}
              onOpenNavigation={() => setSidebarOpen(true)}
            />
            <main id="main-content" tabIndex={-1} className="layout layout--app">
              <Outlet context={{ dark, onDarkChange: setDark }} />
            </main>
          </div>
        </FarmProvider>
      </div>
    </PrivateRoute>
  )
}
