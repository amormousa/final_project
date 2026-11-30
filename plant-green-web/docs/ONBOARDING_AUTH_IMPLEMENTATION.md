# Plant Green Onboarding and Authentication

## Frontend implementation brief

Build the onboarding and authentication screens described below to fit the current `plant-green-web` application. This document replaces the earlier standalone-app assumptions with the routes, providers, localization, and data rules already present in the project.

The supplied screen descriptions cover 14 screen states across eight screen types: six English/Arabic pairs, plus English-only role selection and Arabic-only mobile OTP. Treat English and Arabic as localized states of the same screens, not separate page implementations.

## Existing project context

- React, TypeScript, Vite, and React Router are used.
- `src/app/layouts/AuthLayout.tsx` currently renders `layout layout--auth`, the shared `GuestLanguageButton`, and an `Outlet`. Reuse and extend it for guest auth screens. Do not create a second language-switch mechanism.
- `src/app/providers/AuthProvider.tsx` and `useAuth()` provide an in-memory session with `isAuthenticated`, `role`, permissions, `setSession`, and `clearSession`.
- `ApplicationRole` is currently `owner | business | supplier | admin | insurance_officer`. Signup roles in the supplied designs do not map one-to-one to this type. Do not silently assign role permissions or alter the session contract to make the screen appear functional.
- `src/i18n/index.ts` initializes Arabic, and `setLanguage('en' | 'ar')` updates both i18next and the document `lang`/`dir`. Translation resources live in `src/i18n/locales/en.ts` and `ar.ts`.
- `src/routes/AppRoutes.tsx` currently redirects `/auth` and `/auth/welcome` to `/welcome`; `/welcome` and the auth route tree currently render placeholders. Replace these routes deliberately and avoid route loops.
- Auth feature entry files exist at `src/features/auth/index.ts` and `src/features/auth/pages/index.ts`, but they contain no auth page implementation yet.
- `src/core/api/apiClient.ts` has a configurable API base URL and a placeholder token-refresh contract. There is no signup, login, email verification, mobile verification, password recovery, OAuth, National SSO, governorate, or plan API contract in the current frontend.
- `README.md` says Phase 1 contains no mock business data. Do not present invented telemetry, farm metrics, security certifications, user names, plans, or successful auth as live facts. Use neutral empty states or clearly marked preview-only examples where the screen needs visual data.
- Shared design tokens are in `src/styles/tokens.css`; app surfaces and theme behavior are in the existing layouts and feature styles. Use these tokens and the established CSS conventions.

## Scope and route plan

Implement all screens in this scope, using the existing `AuthLayout` for guest-facing screens and the existing app shell for authenticated application routes.

| Screen | Route | Project-aligned behavior |
| --- | --- | --- |
| Role selection | `/auth/signup/role` | Select a signup persona and continue to farm size. |
| Farm size and plan | `/auth/signup/farm-size` | Select a size tier and continue to account details. |
| Create account | `/auth/signup/account` | Collect profile data and request signup only when a backend contract is available. |
| Email verification | `/auth/verify-email` | Enter a six-digit code; do not accept a hard-coded success code. |
| Welcome / getting started | `/welcome` | Replace the current placeholder with the post-signup welcome screen. It must not claim a real account or active plan unless signup actually succeeded. |
| Login | `/auth/login` | Collect credentials and call the configured auth service only when its contract is defined. |
| Mobile OTP | `/auth/verify-mobile` | Four-digit phone verification UI, reusable for signup and phone-based recovery once those flows are specified by the backend. |
| Forgot password | `/auth/forgot-password` | Collect the registered email and request recovery only when supported by the backend. |

`/auth` should redirect to `/auth/login`. Keep `/auth/welcome` as a compatibility redirect to `/welcome` if existing links may use it. Unknown auth paths should use the existing not-found experience. Successful authentication should enter the existing `/app` flow using `AuthProvider`; do not add a parallel authenticated shell. Keep the existing `/app/*` route protection behavior unless a real auth contract requires a targeted change.

## Screen requirements

### 1. Role selection

- Use the supplied English role-selection content and four-card layout. No Arabic design was supplied; provide Arabic translations using the project i18n resources and normal RTL mirroring.
- Roles: Farmer & Land Owner, Agricultural Company, Equipment & Supply Vendor, and Agronomy & Services.
- Selection must be explicit and keyboard accessible. Continue carries the selected value to the next step.
- The role values are onboarding choices, not automatically application authorization roles. Add a documented mapping only after the product/backend contract confirms it.
- Do not show fabricated “98% Soil Health”, active IoT nodes, enterprise capabilities, or service statistics as real account data. Omit those sample metrics or render them as clearly labeled design previews with non-live values.
- Include order tracking, login, trust, and footer links only where destinations already exist. Unimplemented links should not look like working navigation.

### 2. Farm size and plan selection

- Provide the three described tiers: under 5 feddans, 5–25 feddans, and over 25 feddans.
- Make the selected tier visible and carry role and tier forward to the account step using a small auth-flow context/provider. Keep it scoped to the signup flow; do not add another app-wide state library.
- Keep transient choices in memory. Do not persist passwords, OTPs, email, or phone values to local storage/session storage. If the user refreshes and flow state is lost, return them to the first signup step with a clear path to continue.
- Show plan recommendations as product copy only after they are approved. The example water-savings percentage and tier prices/features are not established project data; omit them or label the screen as a design preview.
- The aerial image, telemetry tiles, and checklist are reference visuals, not connected farm data. Do not imply a farm or sensor has already been connected.

### 3. Create account

- Use a responsive two-column auth page: contextual benefits panel and accessible account form. On small screens, stack panels and keep the form first or otherwise easy to reach.
- Fields: full name, mobile number, email, governorate/region, password, terms agreement. Include show/hide password and a strength hint.
- The only password rule supplied by the design is a minimum of eight characters. Do not invent character-class requirements. The backend remains authoritative when available.
- No governorate data source exists. Do not create an unreviewed governorate list. Use a neutral unavailable/select state until a product-approved list or API is supplied.
- Google signup is not configured. Do not simulate OAuth or show a fake success. Hide the button or render it disabled with a clear “Unavailable” state until credentials and a provider flow are supplied.
- Terms and privacy links should point to real project destinations if present; otherwise expose them as pending destinations rather than dead links.
- Do not send credentials until a defined auth endpoint and request/response contract are available.

### 4. Email verification

- Six-digit OTP fields with paste support, sequential keyboard entry, clear focus, and LTR digit order inside both LTR and RTL layouts.
- Include resend countdown UI. Do not hard-code the sample code `249081`, include an auto-fill success control, or mark an account verified without a server response.
- The “change email” action returns to account details while preserving safe non-secret signup choices. Login links go to `/auth/login`.
- Do not display invented node IDs, encryption claims, or telemetry status as actual account/system status.

### 5. Post-signup welcome

- Replace the current `/welcome` placeholder with the localized welcome design and responsive action cards.
- The user name, plan, field readiness, and completion state must come from signup/auth responses. Do not hard-code “Ahmed”, “100% complete”, a paid/free plan activation, or readiness metrics.
- Until those responses exist, render a neutral onboarding state with actions that lead only to implemented destinations. Do not claim signup succeeded merely because a form was submitted locally.
- Use the existing app shell for actual authenticated dashboard navigation. Do not create a third, competing shell. If the supplied top navigation is required for the logged-in welcome, compose the existing header/sidebar system rather than copying its controls.

### 6. Login

- Responsive split layout with localized, mirrored content and an accessible email/mobile and password form.
- “Remember me” and password visibility should work locally. Forgot-password and signup links navigate to `/auth/forgot-password` and `/auth/signup/role`.
- Google and National SSO are not configured. Do not simulate provider login; hide or disable those actions with an unavailable state until provider contracts/credentials are supplied.
- Do not call `AuthProvider.setSession` with a fabricated role or token. A successful login requires a real API response mapped to the existing session model.

### 7. Mobile OTP

- Four-digit code UI, RTL-aware close/change controls, resend countdown, and SMS/WhatsApp choices as shown in the Arabic reference.
- Keep code digits LTR and keyboard navigable in Arabic.
- The brief shows mobile OTP both as a possible signup step and as a possible recovery route, but the backend/product contract does not say which flow invokes it. Build the screen as a reusable UI variant, but do not claim either flow is wired until that contract is confirmed.
- No hard-coded OTP or simulated phone verification.

### 8. Forgot password

- Responsive split layout, registered email field, back-to-login link, and phone recovery affordance.
- The phone recovery link should navigate to the mobile OTP route only when the recovery endpoint supports that flow. Until then, keep it unavailable or omit the action; do not imply the account can be recovered.
- Do not show unverified TLS/ISO certifications or recovery-time claims as facts. Omit them or identify them as preview-only copy pending approval.

## Shared implementation requirements

### Localization and RTL

- Add all visible UI copy to the existing English and Arabic translation resources. Follow the current `setLanguage()` behavior for language and document direction.
- Mirror layout, field adornments, navigation arrows, and icon placement in RTL. Use logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`) where possible.
- Keep OTP input groups and phone-number formatting explicitly LTR while the surrounding page follows Arabic RTL.
- Do not add a second language state or hard-coded language switch.

### Layout, style, and accessibility

- Extend the existing `AuthLayout` and `layout--auth`; do not introduce duplicate app-wide navigation, providers, or global theme systems.
- Reuse existing icons, controls, token colors, typography, radii, and responsive breakpoints where appropriate. Keep page styles scoped to the auth feature.
- All controls need labels, visible keyboard focus, semantic buttons/links, validation messages, and appropriate autocomplete attributes.
- OTP screens need dialog semantics only when presented as a modal. A standalone verification page should use page/section semantics instead.
- Respect `prefers-reduced-motion`; keep animations limited to opacity/transform.
- Avoid styling internal screenshot IDs such as “04 - Sign Up (English)” as visible product UI. They are design annotations and should be omitted.

### State and API boundaries

- Add a signup-flow context for role, size tier, and non-secret form progress. Keep password and OTP only in component memory for the time they are needed, then clear them.
- Keep auth/session state in the existing `AuthProvider`. Extend it only when a real backend response requires a compatible, reviewed change.
- Auth API contracts are currently absent. Define a small service boundary for future login/signup/verification/recovery calls, but do not invent endpoint shapes or fake successful responses.
- For unsupported submission actions, validate the form locally and show an honest “not connected yet” message; do not show a success state or enter the app.
- Use server-provided data for user name, role mapping, plan, governorates, farm metrics, and verification state once the backend contract exists.

## Acceptance checklist

- The listed routes render the correct screen and do not redirect into placeholder loops.
- Signup role and farm-size selections survive navigation between signup steps without persisting sensitive values.
- Every implemented screen has English and Arabic copy, with correct document direction and mirrored layout.
- OTP boxes remain LTR in RTL pages and support keyboard navigation and paste.
- Unsupported auth providers and backend-dependent submits never pretend to succeed.
- No fabricated business, telemetry, plan, security certification, OTP, or account data is presented as live.
- Login links, back links, and existing app navigation resolve to the routes above.
- Layout works on mobile and desktop, has accessible labels/focus/validation, and respects reduced motion.
- `npm run build` succeeds. Run the project lint command and relevant tests if the implementation changes behavior covered by existing tests.

## Product/backend decisions required before live auth integration

These are contract gaps found in the current repo, not reasons to block the screen implementation:

1. Mapping the four signup personas to `ApplicationRole` and permissions.
2. Signup/login/verification/recovery API endpoints, payloads, error responses, token handling, and session lifecycle.
3. Whether signup verifies mobile, email, or both, and whether mobile OTP is also available for account recovery.
4. Google OAuth and National SSO provider configuration and callback behavior.
5. Approved governorate list, plan names/prices/features, and approved water-savings/product claims.
6. Terms/privacy/support destinations and whether any telemetry/security claims in the reference are approved for production.

Until those decisions are supplied, implement the localized UI and navigation, but keep backend-dependent actions clearly unavailable and non-deceptive.
