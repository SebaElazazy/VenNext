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
- [x] **Admin console**: stats row, review queue + detail panel, approve / request changes
- [x] **Home**: hero, scroll story (step bar removed at owner's request), opportunities, roles, verification, metrics, CTA, footer
- [x] **Globe**: lazy `<vn-universe>` wrapper, off-screen pause, reduced motion
- [x] **Design system**: dev-only site in `design/` (port 5174) rendering the real components and tokens from `web/src`
- [x] **Notifications** (`/notifications`) and **Settings** (`/settings`): not in the handoff; built in the same style

## 4. Polish
- [x] Check every screen against its screenshot at 1440px
- [x] Check collapse behaviour at <1200px and <900px (no horizontal scroll on any route at 1100/860px; KPI dividers fixed)
- [x] Accessibility pass: axe-core WCAG 2.1 AA scan on 20 page states (0 violations), keyboard tab-through with visible focus on every stop
- [x] Hover, focus, selected and loading states match the "Interactions and states" section (checked per screen during the build and audit click-throughs)

## Follow-ups (from the screen build)
- [ ] Move `DotStatus` / `Kpi` (`pages/dashboard/parts.tsx`) into shared components if a 4th screen needs them; `Status` lacks a hollow-dot + white-text tone
- [ ] Shared size variants instead of call-site overrides: 44px `Select`, `Segmented` className/background
- [ ] "Withdraw offer" does nothing and "+ Add category" is disabled (no backend yet)
- [ ] Home top bar: no "Menu" button below 900px (mobile is out of scope)

## 5. Backend (Supabase)
- [ ] Create Supabase project; add `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` to `web/.env.local`
- [ ] Schema: profiles (role), startups, offers, deals, messages, meetings, documents, reviews
- [ ] Row-level security policies per role
- [ ] Swap `api/` fixtures for Supabase queries
- [ ] Auth: email + password sign-up/login, email verification code
- [ ] Storage bucket for Deal Room documents
- [ ] Realtime for Deal Room messages and notifications
- [ ] Role guards on routes (once real auth exists)

## Decisions
- **Backend:** Supabase (auth, Postgres, storage, realtime). Frontend stays on fixtures until section 5.
- **Assets:** logo is in `web/public/logo.svg` (white). Startup logos and team photos still to come from the owner; use placeholders until they land.
- **Role guards:** none for now; routes stay open and "View as" switches dashboards. Add them with real auth.
- **Design System page:** dev-only, so it lives outside the product app in `design/` and imports `web/src` directly so it can't drift.
- **Notifications / Settings:** simple pages built without a handoff design. Admin notifications are generated from the review queue; Settings emails are placeholders until auth exists.
- **Globe data:** land outlines are bundled from npm (`world-atlas`, `topojson-client`); no runtime CDN requests.
