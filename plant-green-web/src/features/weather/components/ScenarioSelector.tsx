import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { scenarios, type ScenarioName } from '../fixtures/scenarios'
import { readDevControls } from '../utils/dev-controls'

export function ScenarioSelector() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { scenario } = readDevControls()

  if (!import.meta.env.DEV) return null

  const handleChange = (next: ScenarioName) => {
    const url = new URL(window.location.href)
    url.searchParams.set('weatherScenario', next)
    window.history.replaceState({}, '', url.toString())
    void queryClient.invalidateQueries({ queryKey: ['weather'] })
  }

  return (
    <select
      aria-label={t('weather.scenarioLabel')}
      className="weather-page__scenario-select"
      value={scenario}
      onChange={(e) => handleChange(e.target.value as ScenarioName)}
    >
      {Object.keys(scenarios).map((key) => (
        <option key={key} value={key}>
          {key}
        </option>
      ))}
    </select>
  )
}
