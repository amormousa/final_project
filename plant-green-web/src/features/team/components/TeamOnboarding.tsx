import { UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface TeamOnboardingProps {
  onInvite: () => void
}

export function TeamOnboarding({ onInvite }: TeamOnboardingProps) {
  const { t } = useTranslation()
  const steps = [t('team.stepAdd'), t('team.stepRole'), t('team.stepInvite')]
  return (
    <section className="team-onboarding" aria-labelledby="team-onboarding-title">
      <h2 id="team-onboarding-title">{t('team.buildTeam')}</h2>
      <div className="team-onboarding__steps">
        {steps.map((step, index) => (
          <div className="team-onboarding__step" key={step}>
            <span>{index + 1}</span><b>{step}</b>
          </div>
        ))}
      </div>
      <button type="button" className="team-button team-button--primary" onClick={onInvite}>
        <UserPlus size={18} aria-hidden="true" />{t('team.addMember')}
      </button>
    </section>
  )
}
