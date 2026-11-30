# Plant Green — Weather Intelligence Implementation Plan

**Status:** Draft; aligned to the current repository and the supplied Weather Backend Design & API Reference  
**Scope:** Blueprint screen 13, Weather Overview; frontend route `/app/weather`  
**Backend target:** ASP.NET Core 8 only  
**Source of truth:** `index.html`, `plant-green-web/README.md`, `plant-green-web/docs/PROJECT_STATUS.md`, accepted architecture decisions, and the supplied Weather Backend Design & API Reference. Confirm any conflict before implementation.

## 1. Goal and boundaries

Deliver the farm-scoped Weather Overview with current conditions, seven-day forecast, rain status, weather risks, alerts, and rule-based advisory information as the approved product scope permits.

Weather is a read and advisory feature. It never sends irrigation, canopy, or device commands. Rules own risk levels and action keys. If an AI explainer is later enabled, it may add text and prioritization only; it cannot create risks, change levels, or alter the rule engine’s action list.

The backend reference is a proposed design, not an implemented service or approved API contract. The current repository contains the React frontend and documents production API contracts as pending. Implement frontend/backend integration only after the API contract, provider, RBAC, and relevant product decisions are approved.

## 2. System rules

- Keep Blueprint screen **13** and the current route **`/app/weather`**. The pasted backend reference’s `/app/farms/weather` is not the current frontend route.
- The selected farm comes from the existing global Farm Switcher state. Do not introduce farm-in-route state or a second selector.
- Frontend stack: use the installed React/TypeScript/Vite/React Router/TanStack Query/i18n tools, shared fetch API client, current permission system, and shared UI states. Do not add Axios or another API client.
- Backend: implement in **ASP.NET Core 8 only**. Do not create or plan a NestJS implementation. Reuse the eventual .NET solution’s established architecture, persistence, authentication, and job infrastructure; do not add a second scheduler or ORM for this feature.
- API wire JSON uses camelCase, IDs are UUIDs, timestamps are timezone-aware ISO 8601, and errors follow the platform’s Problem Details shape (`code`, `message`, `traceId`). Collection responses use `{ items, total, page, pageSize }` where pagination applies.
- Tenant isolation is mandatory: authorize the user for the farm and organization at the backend data-access boundary. Use PostgreSQL RLS if configured; otherwise centralize the required organization filter in repositories/query services.
- No live-looking invented farm or weather data. Mock/preview fixtures are allowed only when clearly labelled, isolated from real API behavior, and needed for an approved design/feature phase.
- Support Arabic/English via the existing locale system; Arabic is the initial locale. Use logical CSS properties and locale/time-zone-aware formatting.
- Frontend permission checks improve UI behavior but do not replace backend authorization.

## 3. Frontend plan

### Structure and integration

Work inside `plant-green-web/src/features/weather/`, following its actual current folders and the conventions of implemented features. Keep page, components, query hooks, API service, and types within the feature boundary as needed; do not create a general provider framework for one screen.

- Render through the existing lazy route and authenticated app shell at `/app/weather`.
- Read the selected farm ID from the existing Farm Switcher state.
- Use TanStack Query for server data. Query keys include farm identity (for example, `['weather', farmId, 'overview']`); do not request without a selected farm. Prevent data from a previously selected farm appearing as current after a farm switch.
- Call the existing fetch API client. It owns base URL, auth/refresh handling, and shared API errors. Do not put credentials or external weather-provider keys in Vite env/browser code.
- Keep server data in TanStack Query; do not duplicate it in Zustand or local/session storage.
- Match frontend types to the approved API contract. Validate the response using the project’s established method; do not add Zod unless the project adopts it.

### Page content and states

Implement approved Weather Overview content: current conditions, seven-day daily forecast, rain detection, and supported weather impact information. Add risks, alert list/actions, recommendations, or history only when those sections are confirmed in the active screen specification and their contracts are approved.

Use shared presentation for Loading, Success, Error, Empty/Unavailable, Normal/all-clear, and Permission Restricted. A missing snapshot is not zero weather and not an all-clear result. A valid empty risk list means no active risks; unavailable data means the system could not evaluate conditions. Keep stale/fresh status visible if the API contract provides it.

Use the shared read-only feedback and visual components. This feature has no control mutations. If alert acknowledgement/resolution is approved for the page, use the platform alert API and explicit status transition behavior; that mutation does not issue a device command.

### Localization and accessibility

- Add feature strings to the established Arabic and English locale resources.
- Format forecast dates, timestamps, values, and units using `Intl` with the active locale and the agreed farm/provider time zone.
- Use CSS logical properties; review RTL and LTR at mobile and desktop widths.
- Follow existing design tokens and keyboard/focus/contrast conventions.

## 4. .NET backend design

### ASP.NET Core request path

Use the .NET solution’s existing layering and conventions. The supplied reference suggests these responsibilities; adapt names to the actual .NET solution rather than creating a parallel architecture:

```text
ASP.NET Core controllers / endpoints
  -> authentication, authorization, request validation
  -> application query/services (weather, alerts, recommendations)
  -> repositories / ORM and provider abstractions
  -> PostgreSQL

Hosted background jobs / existing scheduler
  -> weather fetch and forecast update
  -> risk analysis
  -> alert generation and resolution
  -> optional recommendation explanation and notification dispatch
```

HTTP requests read persisted results. They do not call the weather provider, evaluate the risk engine, or wait for AI. Use the existing .NET job runner if one exists. If none exists, select and document a single supported scheduler for the backend before implementation; do not adopt a second job system for weather alone.

### ASP.NET Core responsibilities

- Reuse platform authentication and shared authorization policies; do not add weather-specific login/authentication.
- Authorize each farm request for role, organization membership, and farm access. Owner and Business are the baseline Blueprint roles. Supplier is denied. Keep Admin denied until the RBAC mismatch is resolved.
- Use async I/O, cancellation tokens, structured logging, dependency injection, and the solution’s existing controller/endpoint and service patterns.
- Map domain/application errors to the shared Problem Details response; include stable error `code` and trace ID.
- Keep provider and AI credentials in backend configuration/secret storage.
- Keep command services out of the weather feature dependency graph; weather endpoints must not write to `device_commands` or irrigation/canopy state.

### Provider and jobs

The supplied backend reference proposes a scheduled write path. Treat the design as a target pending provider and freshness approval:

1. **Weather fetcher:** read farm coordinates from the authorized farm record, request the selected provider, validate/normalize values and units, and store a snapshot with provider observation time, fetch time, source, and validity metadata. On provider failure, log and retain the last known snapshot; never fabricate replacement readings.
2. **Forecast updater:** persist forecast points for the approved horizon/granularity and replace superseded forecast data safely. The proposed contract is 24 hourly points and seven daily points; confirm the UI and provider need before locking this behavior.
3. **Risk analyzer:** run deterministic rules outside the HTTP request, using approved crop/stage thresholds and a clock injected for deterministic behavior. Persist assessments with the inputs/rule ID needed to explain the result. Do not activate placeholder thresholds as production rules without agronomy approval.
4. **Alert generator/resolver:** reconcile alerts against assessments, avoid duplicates, update ongoing alerts, and resolve cleared risks using approved hysteresis rules. Alert transitions must be explicit and auditable.
5. **Recommendation explainer (optional later phase):** call an approved AI service from the backend only. Accept it only for wording/prioritization grounded in existing risk IDs; rules remain authoritative. Use a deterministic rules-only fallback if AI fails.
6. **Notification dispatcher (later phase):** use the platform’s approved outbox/queue and notification providers. Do not add real push, email, or SMS delivery until provider, consent, and Critical-alert policy are approved.

Open-Meteo and any other named provider in the supplied draft are examples only. Select a provider after reviewing commercial terms, resolution, rate limits, attribution, and operations. Never call it directly from the browser for production.

## 5. API contract proposal

The following routes come from the supplied reference and are **proposed**, not yet production contracts. Publish and agree the contract in `plant-green-web/docs/api/README.md` or the shared API documentation before wiring the frontend. Retain the Blueprint route where it fits; agree any additions before implementation.

| Method | Proposed route | Purpose | Status |
|---|---|---|---|
| GET | `/api/farms/{farmId}/weather` | Current conditions, risk counts, open weather-alert count, source/freshness | Blueprint lists `/api/farms/:id/weather`; exact response pending |
| GET | `/api/farms/{farmId}/weather/forecast?granularity=daily` | Seven-day daily forecast; hourly mode only if screen needs it | Proposed by supplied backend reference |
| GET | `/api/farms/{farmId}/weather/risks` | Current active risk assessments | Proposed; depends on approved rules |
| GET | `/api/farms/{farmId}/weather/recommendations?lang=ar` | Rule-backed advisory text | Later; AI is optional and server-side only |
| GET | `/api/farms/{farmId}/weather/history?from=&to=` | Historical aggregates | Later; backend persistence and product scope required |
| GET | `/api/alerts?farmId=&type=&riskLevel=&status=&page=&pageSize=` | Shared paginated alerts with optional filters | Extend existing shared contract only after review |
| PATCH | `/api/alerts/{id}` | Acknowledge/resolve supported alert state | Existing Blueprint endpoint; confirm transitions and authorization |
| GET/PATCH | `/api/notifications/preferences` | User’s own channel preferences | Later; platform-level notification work |

For farm IDs outside the caller’s organization, the reference proposes `404 farm_not_found` to avoid confirming that another tenant’s farm exists. The shared backend security policy should decide this consistently across endpoints. Other proposed errors include `weather_unavailable`, `invalid_granularity`, `range_too_large`, `alert_not_found`, and `invalid_transition`; confirm their status codes and shared Problem Details mapping before coding.

All timestamps must include offsets on the wire. Unit-bearing fields should be explicit (`tempC`, `windKmh`, `rainMm`). A missing current snapshot should be an unavailable error/state, not a zero-filled success. A successful empty risk collection is a normal/all-clear state. Daily forecast response should have exactly seven items only if that is part of the approved contract.

## 6. Data model proposal

The Blueprint currently includes `weather_snapshots` and shared `alerts`; the supplied reference proposes extending those and adding further tables. Schema changes require review against the actual shared database/ORM migrations and backend conventions.

| Table | Proposed role | Decision |
|---|---|---|
| `weather_snapshots` | Persist farm observations with source/observed/fetched/validity times | Reuse and extend only after migration review |
| `weather_forecasts` | Persist provider forecast points | Proposed new table; confirm retention and granularity |
| `weather_risk_assessments` | Persist deterministic risk outputs and triggering inputs | Proposed new table; requires approved rules and retention |
| `alerts` | Shared alert lifecycle; weather types and assessment link | Extend shared model, do not create duplicate weather alert table |
| `ai_recommendations` | Store advisory explanation if/when AI phase is approved | Later; reuse shared table if compatible |
| Notification preferences/logs | Consent, routing, delivery audit | Later platform-level decision |

Use UUIDs, `timestamptz`, foreign keys, farm/organization scoping, appropriate indexes, and the shared migration process. Do not create tables solely because they appear in the proposal. Review indexes for farm/time/granularity/status query patterns. Store input JSON only if the security, retention, and data-minimization review approves it.

## 7. Access, tenancy, and safety

- Owner and Business: weather read access as described in the Blueprint, subject to backend policy.
- Supplier: no access.
- Admin: keep denied until the Blueprint’s limited monitoring row and the current project’s staff-control policy are reconciled by the RBAC owner.
- Scope every repository read/write to the authorized farm and organization; do not rely on route guards or a caller-supplied farm ID.
- Weather endpoints are read-only. Background jobs may persist weather/risk/alert records but never create device commands.
- User-initiated alert acknowledgement is an alert-state update only. It does not resolve or trigger equipment behavior.
- AI is optional and server-side; no provider keys or sensitive farm context sent until privacy/provider approval.

## 8. Delivery phases

### Phase A — Frontend shell (can start now)

Inspect existing weather feature, Farm Switcher, API/query, permission, locale, and shared feedback patterns. Implement the localized `/app/weather` shell with honest loading/unavailable/error/empty/restricted states. Use clearly labelled preview content only if needed for design review.

**Exit:** route is integrated; farm changes are isolated; no fabricated live values or control actions.

### Phase B — Shared contract and .NET foundation

Select/fix the ASP.NET Core 8 solution location and existing backend conventions. Agree the current weather/forecast contract, authentication/RBAC, tenant behavior, freshness, provider, errors, and migrations. Document approved endpoints and examples in shared API docs.

**Exit:** reviewed contract and schema plan; .NET implementation location, auth policies, provider choice, and job-hosting approach are known.

### Phase C — .NET read path and ingestion

Implement the authorized read endpoints and provider ingestion/forecast jobs in ASP.NET Core 8. Use existing PostgreSQL, ORM, migration and scheduler conventions. Add only approved schema changes. Return persisted snapshots/forecasts with source and freshness metadata; never call the provider during page requests.

**Exit:** contract and authorization tests pass; stale, unavailable, and provider-failure behavior are documented.

### Phase D — Rules and alerts

After agronomy owners approve thresholds, implement the deterministic .NET risk engine and scheduled alert reconciliation. Keep rule configuration and shared JSON vectors aligned with any frontend reference implementation. Add alert APIs only to the agreed screen scope.

**Exit:** rule vectors agree, alert creation is idempotent, status transitions are valid, and tenant isolation is covered.

### Phase E — Frontend real-data integration

Connect the React feature to the approved endpoints with the shared API client and TanStack Query. Implement freshness, error, and all-clear behavior from the contract. Verify selected-farm isolation, roles, Arabic/English, and RTL/LTR.

**Exit:** real approved data renders correctly without exposing another farm’s data or implying control.

### Later: AI, notifications, and history

Treat AI explanation, multi-channel notifications, preference consent, and historical analytics as separate approved phases. They require provider/privacy/consent/retention decisions and are not prerequisites for the read-only current/forecast screen.

## 9. Verification plan

Follow the existing frontend scripts and the selected .NET solution’s established test commands. Do not add tests or run checks unless the implementation task requests verification.

When verification is requested, cover:

- Frontend: query key includes farm, no-farm behavior, loading/error/unavailable/all-clear states, role handling, locale formatting, and farm switching.
- .NET API: response shape, Problem Details mapping, input validation, authorization, tenant isolation, missing/stale data, and pagination/state transitions where implemented.
- Provider/jobs: fake provider and clock; normalization, provider failure retaining last good snapshot, forecast cardinality, and idempotent writes.
- Rules/alerts: approved shared vectors, duplicate prevention, hysteresis/resolution, and no command writes.

## 10. Decisions required before production data

1. Confirm ASP.NET Core 8 solution/repository location and its existing data-access and job-hosting conventions.
2. Select a production weather provider and approve its commercial use, attribution, resolution, rate limits, and fetch schedule.
3. Approve response schema, units, time zone, freshness/stale policy, rain detection semantics, and exact forecast horizon.
4. Approve crop/stage thresholds and who owns them.
5. Resolve Admin read access with the RBAC owner.
6. Decide which later capabilities are in scope: alerts and acknowledge/resolve, AI explanation, notifications, history.
7. Approve retention and privacy rules for historical observations and stored risk inputs.

## 11. First implementation slice

Start with the existing React feature shell at `/app/weather` and confirm the Farm Switcher, permission, query, locale, and feedback patterns. In parallel, document the proposed contract and identify the ASP.NET Core 8 backend location and conventions. Implement real data only after provider, API, tenant/RBAC, and freshness decisions are approved.
