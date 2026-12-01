import { useTranslation } from 'react-i18next'

export function TeamPageHeader() {
  const { t } = useTranslation()
  return (
    <header className="team-page__header">
      <div>
        <p className="team-page__eyebrow">{t('sidebar.brand')}</p>
        <h1>{t('team.title')}</h1>
        <p className="team-page__subtitle">{t('team.subtitle')}</p>
      </div>
      <span className="team-page__sample"><span />{t('team.sampleData')}</span>
    </header>
  )
}
