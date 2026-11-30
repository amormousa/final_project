# Weather feature — Step 0 + Step 1 (contract, seam, mocks)

This covers the companion doc's Step 0 ("Contract first") and Step 1 ("Data
seam and mocks") — everything before any screen component exists. Nothing
here depends on React except the hooks in `hooks/`.

## What's in here

```
types/
  common.schemas.ts      Page<T>, Problem Details, WeatherApiError
  weather.schemas.ts      every entity's Zod schema + inferred TS type
fixtures/
  farm-context.ts         3 mock zones (tomato/flowering, cucumber/vegetative, wheat/germination)
  scenarios/
    _shared.ts            deterministic helpers (no Math.random, no live clock)
    calm.ts                all-clear: zero active risks
    heatwave-dry.ts         heat_stress (high) + humidity (moderate), zone-1/zone-2
    wind-dust.ts            wind (high) + dust_storm (moderate, low confidence), farm-wide + zone-3
    index.ts                scenario registry + getScenario()
api/
  weather.api.ts          the seam — WeatherProvider interface + VITE_WEATHER_MODE switch
  providers/mock.provider.ts  mock implementation: scenarios + dev controls + in-memory alert store
utils/
  dev-controls.ts         reads ?weatherScenario=&weatherState=&weatherLatencyMs= (DEV only)
  intl.ts                 Intl-based AR/EN formatters, no hand-rolled date/number logic
hooks/
  keys-and-farm.ts        query-key factory + useSelectedFarmId() wired to FarmContext
  useWeatherOverview.ts
  useWeatherForecast.ts
  useWeatherRisks.ts
  useWeatherAlerts.ts      + useUpdateWeatherAlert() (optimistic ack/resolve)
  useRecommendations.ts
__tests__/
  fixtures.schema.test.ts  every scenario's output parses against the Zod schemas (Vitest)
```

## Dev controls

With the dev server running, these query params change what the mock
provider returns, without touching code:

- `?weatherScenario=calm|heatwave-dry|wind-dust`
- `?weatherState=loading|error|empty|forbidden`
- `?weatherLatencyMs=1500`

## Running the fixture tests

```
npx vitest run src/features/weather/__tests__/fixtures.schema.test.ts
```

This is the test that has to pass before Step 2 (screen components) starts —
if a scenario doesn't parse, nothing built on top of it will render correctly.

## What's deliberately NOT here yet

- No rule engine (`engine/`) — risks and alerts above are **hand-written per
  scenario**, not computed from `evaluateRisks()`. That's Step 3; today's
  mock is just enough for the screen shell (Step 2) to have something real
  to render against.
- No React components (`components/`, `pages/WeatherPage.tsx`) — Step 2.
- No AI explainer — `origin: "rules+ai"` on mock recommendations is a
  placeholder string, not a real AI call; see the backend doc §7.7 for
  where that actually belongs (server-side, never in the frontend).
- No live Open-Meteo provider — Step 6, dev/demo only.

See the companion docs for the full plan:
*"Plant Green — Weather Intelligence: Implementation Plan"* (frontend) and
*"Plant Green — Weather Intelligence: Backend Design & API Reference"* (backend).
