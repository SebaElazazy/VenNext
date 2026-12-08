# Tasks

Build order for the frontend. Each screen spec is in [design_handoff_vennext/README.md](design_handoff_vennext/README.md). Tick items as you finish them and add any follow-ups you find.

## 0. Setup
- [x] Scaffold Vite + React + TS in `web/`
- [x] Add Tailwind v4 (`@tailwindcss/vite`)
- [x] Write README.md, AGENTS.md, CLAUDE.md, docs/ARCHITECTURE.md, docs/TASKS.md
- [x] `.gitignore` covers `dist`, `node_modules` (in `web/.gitignore`)
- [x] Install `react-router`, `lucide-react`

## 1. Foundation
- [x] `index.css`: `@theme` tokens (colours, fonts, radii, easing), Geist font import, base body styles, global `:focus-visible` ring, reduced-motion rule
- [x] `types.ts`: Startup, User, Role (screen-specific shapes live next to their fixtures)
- [x] `lib/format.ts`: money, relative time (dates are display strings in fixtures for now)
- [x] `lib/validation.ts`: email regex, password rules
- [x] `data/` fixtures pulled from each `.dc.html` `renderVals()`
- [x] `api/` async wrappers over the fixtures
- [x] `SessionContext` (mock user + role)
- [x] Route table in `App.tsx` with placeholder pages

## 2. Shared components
- [x] Button (primary / secondary / link, loading state)
- [x] Field (input, select with custom chevron, textarea, helper, error)
- [x] Checkbox, Radio, RadioCard, Switch
- [x] Status, Tag, Tabs, Segmented, IconButton (+ badge), Avatar
- [x] PublicLayout (top bar: sticky, logged-in/out states)
- [x] AuthLayout
- [x] AppLayout (sidebar: role switcher, nav with badges, footer, log out)

## 3. Screens
- [x] **Log in / Sign up / Forgot / Verify**: validation, loading labels, resend countdown, role side panel
- [x] **Browse startups**: search, filters + "More filters", chips, sort, list/cards toggle, favourites, empty state, URL params
- [x] **Startup details (Qafla)**: plain hero, facts row, sticky "On this page" with scroll-spy, revenue bar chart, team, documents, action panel
- [x] **Investment offer**: compose → review → sent → counter; amount range check, structure-dependent fields, live term sheet
- [x] **Deal Room**: pipeline, tabs, meetings (slot picker, "Send N times"), notification dropdown, right rail
- [x] **Founder dashboard**: stats, offers list, readiness checklist, notifications
- [x] **Investor dashboard**: metrics, thesis matches, sent offers table, favourites, history
- [x] **Admin console**: backend-backed stats, review queue + detail panel, persisted review decisions, offer monitoring, reports and category creation
- [x] **Home**: hero, scroll story (step bar removed at owner's request), opportunities, roles, verification, metrics, CTA, footer
- [x] **Globe**: lazy `<vn-universe>` wrapper, off-screen pause, reduced motion
- [x] **Home opening**: once-per-session CSS entrance + globe converge/dolly in the render loop; idle-loaded three.js, DPR 1.5, hidden-tab pause, still frame on weak devices (see WORKLOG 2026-10-28)
- [x] **Design system**: dev-only site in `design/` (port 5174) rendering the real components and tokens from `web/src`; local only, not in the repo
- [x] **Notifications** (`/notifications`) and **Settings** (`/settings`): not in the handoff; built in the same style

## 4. Polish
- [x] Check every screen against its screenshot at 1440px
- [x] Check collapse behaviour at <1200px and <900px (no horizontal scroll on any route at 1100/860px; KPI dividers fixed)
- [x] Fully responsive from 360px (2026-10-28): app sidebar becomes a menu bar below 900px, a 640px phone breakpoint, stacked tables, 40px tap targets, 16px inputs; `e2e/responsive.spec.ts` sweeps 25 routes at 360/390/768/1024 for sideways scroll
- [ ] Home scroll story on phones: the full-height steps (they pace the globe) leave long empty gaps; consider shorter steps below 640px
- [ ] Check the phone layouts on a real device (iOS Safari and Android Chrome); the tests use desktop Chromium at phone widths
- [x] Accessibility pass: axe-core WCAG 2.1 AA scan on 20 page states (0 violations), keyboard tab-through with visible focus on every stop
- [x] Hover, focus, selected and loading states match the "Interactions and states" section (checked per screen during the build and audit click-throughs)
- [x] Motion pass: press feedback, popover/stage/status entrances, reduced motion keeps colour fades, cheaper header and progress-bar animations (see WORKLOG 2026-10-28)
- [x] Founder dashboard "Reject" asks for confirmation (local state; persist in the backend phase)
- [ ] Check the new motion by eye in a real browser at 1440px (the tests check the classes and timing, not how it feels); measure the Home header blur in the DevTools Performance panel with 4× CPU throttling

## Follow-ups (from the screen build)
- [x] `DotStatus` / `Kpi`: reviewed; still only used by the three dashboards, so they stay in `pages/dashboard/parts.tsx`. Move them to `components/` when a fourth screen needs them
- [x] Shared size variants instead of call-site overrides: `Select size="lg|md|sm"` (48/44/36px), `Segmented className`
- [x] "+ Add category" (inline form with validation) persists through the authenticated Admin API and displays failures; offer withdrawal behavior is unchanged
- [x] Public top bar "Menu" button below 900px (Home, Browse, Startup details), as in the prototype
- [x] Automated tests: Vitest unit tests for `lib/` and a Playwright + axe browser suite in `e2e/` (`npm test`, `npm run test:e2e`)
- [ ] Globe boot is one ~60ms main-thread task (~240ms at 4× throttle): split it or move the land mask to a worker if lower-end desktops show jank during the Home opening
- [ ] Run the tests in CI (e.g. a GitHub Actions workflow running build, lint, `npm test` and `npm run test:e2e`). Blocked: the tests are git-ignored (local-only) since 2026-10-28

## BRD gaps (from `docs/Startup_Investment_Platform_BRD_EN_FINAL.pdf`)
Screens the BRD requires that the design handoff didn't cover. Build them in the existing visual language.
- [x] **§7.4 Investor profile** (FR-015–017): `/investor/profile`, with name, photo, background, experience, expertise, previous investments, preferred industries, stages, ticket range, partnership types, markets and value added
- [x] **§7.2–7.3 Founder startup wizard** (FR-006–013): `/founder/startup` (edit) and `/founder/startup/new` (create), 8 steps in `?step=`, with drafts, team, BMC, business plan, financials, requirements and terms, an optional pitch deck PDF, and submit for review
  - [ ] Derive the founder dashboard's "Investment readiness" percentages from the startup draft (they show 0% until then); share the draft through `api/` once it's persisted
  - [ ] FR-014: hide startups from Browse until they're approved and published (needs the backend's status column)
  - [ ] Founder logo and pitch deck uploads: enforce the same types and limits (JPG/PNG/WebP up to 2 MB; PDF up to 20 MB) in the Storage bucket policy
- [ ] **§7.6 Founder offer responses** (FR-023–024): accept, reject, request changes and counter from the founder side; all six offer statuses
- [ ] **§7.8 Verification submission** (FR-036, FR-038): founder uploads identity, business and document checks; add the "Not submitted" and "Rejected" statuses
- [ ] **§7.5 / §12.2 Browse:** revenue and startup-status filters; pagination
- [x] **§7.13 Saved startups:** persist favorites across Browse, Startup Details and the investor dashboard through the authenticated API
- [ ] **§7.13 Favorites page:** standalone page remains unimplemented
- [ ] **§14 Pages:** About; "set new password" (reset link target); standalone My offers, Messages and Meetings pages
- [ ] **FR-041 Admin user management**; separate admin pages per §14 if the single console gets too crowded
- [ ] **§7.11 Meetings:** request and confirm flow; deal and meeting notes

## Before the backend (from the 2026-10-28 security audit)
Do these before starting section 5.
- [x] Keep the Design System site (`design/`) out of the repo; it stays on the owner's machine (root `.gitignore`)
- [x] Ignore `.env` / `.env.*` everywhere (root `.gitignore`); only an `.env.example` may be committed
- [x] Remove the URL-driven auto-login in `layouts/AppLayout.tsx`: role routes and "View as" now only select the demo workspace (`viewRole`); `logIn()` is called only by the login form (2026-10-28)
- [ ] With Supabase: real session checks and route guards, with access enforced by RLS (route guards are UX only)
- [x] Photo upload in `pages/InvestorProfile.tsx`: accepts only `image/jpeg`, `image/png`, `image/webp` (SVG, GIF and other `image/*` types are rejected) (2026-10-28)
- [ ] Enforce the same photo types and 2 MB limit in the Storage bucket policy
- [x] Globe (`vendor/universe.js`): labels, cards and the hover tooltip are built with `createElement` and text nodes instead of `innerHTML`, so a startup named `<img onerror=…>` renders as text (2026-10-28)
- [x] Self-host Geist and Geist Mono via `@fontsource` (no Google Fonts request, so visitor IPs aren't sent to Google)
- [x] Add a Content Security Policy: build-only `<meta>` from `vite.config.ts`, all `'self'` plus `blob:` images; no violations on any route in `vite preview` (2026-10-28)
  - [ ] With Supabase: add its `https://` and `wss://` URLs to `connect-src`; at hosting time send the policy as a header plus `frame-ancestors 'none'` (a meta can't set it)
- [x] Never give the Supabase `service_role` key a `VITE_` prefix (anything `VITE_` ships in the browser bundle); only the anon key belongs in `web/.env.local`. Warning and the two keys are in `web/.env.example` (2026-10-28)

## 5. Backend (.NET 10 + Supabase Postgres)
- [x] Domain layer: entities, enums, complex types, BaseEntity (complete, pre-existing)
- [x] Infrastructure layer: AppDbContext, migrations, configurations, seed data (complete, pre-existing)
- [x] Application layer: DTOs, service interfaces, repository interfaces, service implementations
- [x] Infrastructure repositories: EF Core implementations for startups, offers, deals, profiles, notifications, categories, countries, reports
- [x] Dependency injection: `AddInfrastructure` + `AddApplication` registered in Program.cs
- [x] API controllers: Startups, Offers, Deals, Profiles, ReferenceData, Notifications, Dashboards, Admin (+ existing Ping, Test)
- [x] Auth: JWT Bearer (Supabase ECDSA Sha256), policies FounderOnly/InvestorOnly/AdminOnly, app_suspended check
- [x] `web/.env.example`: added `VITE_API_URL`
- [x] Frontend `api/` stubs: wired to backend endpoints via `lib/apiClient.ts` + `lib/sessionToken.ts`
- [x] `dotnet build`: 0 warnings, 0 errors
- [x] `web/.env.local`: created with `VITE_API_URL=http://localhost:5180` (local only, never committed)
- [x] CORS: `http://localhost:5173` already in `appsettings.Development.json` (Vite dev port); production origin to be added at hosting time
- [ ] Configure the API's `ConnectionStrings:Supabase` with the Session Pooler and `vennext_api` login; keep the owner connection migration-only and uncommitted

### Integration stabilization (2026-12-03)
- [x] Align the reference-data API route with the frontend and create the empty investor profile when an investor account is created
- [x] Investor profile upsert creates the missing investor profile on first save, preserves omitted relationship lists, and the UI confirms a persisted read-back
- [x] Startup details map the backend DTO, surface request failures, and avoid presenting unsupported matching, use-of-funds, offer-count, committed-amount, or document-download data as fact
- [x] Investor favorites use the backend API; dashboard metrics no longer substitute fabricated matching, history, or committed totals
- [x] Enforce the private bucket's MIME and size limits in the upload helper, deal UI, and backend validation
- [ ] Verify investor profile, favorites, offers and startup workflows with the approved authenticated account and read-back
- [x] Implement the `vennext_api` least-privilege runtime role, transaction-scoped verified user context, and table RLS policies (migration not applied)
- [ ] Apply migrations with the owner connection, provision the `vennext_api` login, and live-test profile creation and row access with separate accounts
- [ ] Configure an authorized signer for private Storage downloads

### Admin integration (2026-12-03)
- [x] Persist startup review decisions and category creation through the existing authenticated Admin endpoints; show success only after API confirmation
- [x] Return real category/startup/offer counts, offer monitoring, and verification checks from the admin dashboard; preserve report Open/Resolved/Dismissed distinctions
- [ ] Restart the running API to load the new Admin dashboard DTO, then live-test with an existing authorized Admin session; Admin user/offer management endpoints are not implemented

## Decisions
- **Backend:** Supabase (auth, Postgres, storage, realtime). Mock data was removed on 2026-10-28; until section 5 the `api/` stubs return empty results. Browser tests serve their own test data (`e2e/mockApi.ts`).
- **Assets:** logo is in `web/public/logo.svg` (white). Startup logos and team photos still to come from the owner; use placeholders until they land.
- **Role guards:** none for now; routes stay open and "View as" switches the demo workspace (`viewRole`), which is separate from the signed-in user. Add guards with real auth; RLS is the actual access control.
- **Design System page:** dev-only, so it lives outside the product app in `design/` and imports `web/src` directly so it can't drift. Not tracked in git (2026-10-28): it exists only on the owner's machine.
- **Notifications / Settings:** simple pages built without a handoff design. Admin notifications are generated from the review queue; Settings emails are placeholders until auth exists.
- **Globe data:** land outlines are bundled from npm (`world-atlas`, `topojson-client`); no runtime CDN requests.
