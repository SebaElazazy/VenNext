# Architecture

## Overview
A single-page React app in `web/` that implements the 10 screens of the VenNext design handoff. Every screen loads its records through a thin async `api/` layer (via `lib/useApi.ts`). There's no mock data: until Supabase is wired in, `api/` returns empty lists and `undefined`, so screens show their empty and "not found" states.

```
Browser ──► React Router ──► Layout (Public | App) ──► Page ──► components/
                                                        │
                                                        └──► api/*.ts ──► Supabase (empty stubs today)
```

## Stack
| Concern | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript | The owner's choice (the handoff assumed Angular; see AGENTS.md) |
| Build | Vite 8 | Already scaffolded |
| Styling | Tailwind v4, tokens in `@theme` | One source for tokens, no config file |
| Routing | `react-router` (declarative `<Routes>`) | Standard; 10 routes |
| Icons | `lucide-react` | The handoff specifies Lucide geometry |
| 3D | `three@0.160`, `world-atlas` + `topojson-client` (land outlines) | Globe on Home only, lazy-loaded; no runtime CDN requests |
| State | `useState` / `useReducer` + one `SessionContext` | Screens are mostly independent; no store needed |
| Globe | `docs/.../universe.js` (`<vn-universe>`) + `three` | Already written; wrap it, don't rewrite it |
| Fonts | Geist 300/400/500, Geist Mono 400 (self-hosted via `@fontsource`, Latin subset only, imported in `main.tsx`) | From the spec; no Google Fonts request |
| Unit tests | Vitest (shares the Vite config) | Pure logic in `lib/`; `src/**/*.test.ts` |
| Browser tests | Playwright + `@axe-core/playwright` | Real flows, focus, URL state and WCAG 2.1 AA scans; `e2e/` |

Not chosen yet: a form library, a data-fetching library. Add them when a real need shows up (for example, when the backend arrives, consider TanStack Query).

## Tests
- **`src/lib/*.test.ts` (Vitest):** money formatting, relative time, email and password rules, startup wizard step validation, calendar maths (including the local month at a UTC month boundary, run in `Africa/Cairo`), the weak-device check.
- **`e2e/routes.spec.ts`:** every URL renders and passes an axe WCAG 2.1 AA scan; no sideways scroll at 1100/860px; the globe releases its WebGL context when you leave Home.
- **`e2e/globe.spec.ts`:** the globe's own render loop, observed through its renderer and its reads of `#narrative` (not the page's global rAF): never two draws in one frame; no frames, pending frame or layout reads while faded, hidden or off-screen; restarts on return; stopped for good after leaving Home. Also record names rendering as text, not markup.
- **`e2e/flows.spec.ts`:** auth validation and login, role routes and "View as" never signing anyone in, Browse URL filters and the narrow-screen menu, offer withdrawal (reset + keyboard focus), Deal Room tabs and notifications, dashboard state, admin categories, notifications.
- **`e2e/investor-profile.spec.ts`, `e2e/startup-wizard.spec.ts`:** BRD gap screens: validation, focus, file checks, entry points, axe scans of error states.
- **`e2e/home-intro.spec.ts`:** Home opening: headline never waits for the globe, CTAs usable mid-intro, once per session, no three.js before `load`, still frame on weak devices, no animations under reduced motion.
- **`e2e/fixtures.ts`:** fails any test whose page throws or logs a console error.
- **`playwright.config.ts`:** starts its own dev server from this checkout on port 5180 (`PW_REUSE_SERVER=1` opts in to reusing one already there; otherwise an occupied port is an error), 4 workers locally and 2 on CI, and traces only on CI's retry (tracing every test tripled the run time and caused teardown timeouts).
- **Vitest:** `unstubEnvs` restores `vi.stubEnv` values (the `TZ` stubs) before every test.

## Folder structure (`web/src`)
```
main.tsx              entry; BrowserRouter + SessionProvider
App.tsx               route table + scroll-to-top / #hash scrolling
index.css             @import "tailwindcss" + @theme tokens + base styles (focus ring, font smoothing, reduced motion)
session.tsx           SessionContext: mock signed-in user (logIn / logOut, login form only) + viewRole (demo workspace)

layouts/
  PublicLayout.tsx    public top bar (Home, Browse, Startup Details)
  AuthLayout.tsx      64px header with wordmark + "‹ Back to site"
  AppLayout.tsx       212px dashboard sidebar (Founder, Investor, Admin, Deal Room)

pages/
  Home.tsx
  Auth.tsx            login | signup | forgot | verify (mode from route)
  Browse.tsx
  StartupDetails.tsx
  Offer.tsx           compose → review → sent → counter
  DealRoom.tsx
  FounderDashboard.tsx
  InvestorDashboard.tsx
  AdminConsole.tsx
  Notifications.tsx   list for the session role; All / Unread; mark all read
  Settings.tsx        profile, password, notification preferences (not persisted yet)
  InvestorProfile.tsx BRD §7.4: about, thesis, previous investments, value added (not persisted yet)
  StartupWizard.tsx   BRD §7.2–7.3: 8-step founder profile create/edit (?step=), drafts, submit for review (not persisted yet)
  dashboard/parts.tsx Page, H2, Kpi, DotStatus shared by the three dashboards

components/           shared UI, added only once 2+ screens use it
  Button.tsx          primary | secondary | link; lg/md/sm; loading state; `to` renders a Link
  Field.tsx           Field (label + helper/error) + Input, Select (custom chevron), Textarea, MoneyInput
  Checkbox.tsx        Checkbox + CheckGroup (fieldset with a shared error)
  Radio.tsx (Radio + RadioCard), Switch.tsx
  DatePicker.tsx      themed date / month picker (field-styled button + calendar popover; arrows, Page Up/Down, Escape)
  Status.tsx          Status (dot + label) + VerificationStatus
  FormSection.tsx     Section (title + note | form) and SaveRow, shared by Settings and Investor profile
  ui.tsx              Tag, Avatar, CountBadge, IconButton, Segmented, Logo
  Globe.tsx           lazy wrapper for <vn-universe> (idle-loaded; still image on weak devices)

vendor/
  universe.js         globe custom element (from the handoff; three + land data from npm, rAF only while visible, DOM-built overlays, disposes WebGL on unmount)

data/                 record types and fixed reference lists (countries, industries, options, field labels); no records
  startups.ts, startupProfile.ts, offer.ts, deal.ts, auth.ts,
  founderDashboard.ts, investorDashboard.ts, admin.ts, investorProfile.ts,
  startupDraft.ts     founder wizard: draft shape, options, Qafla + empty drafts
api/                  async data functions (getStartups, getDeal(id), getFounderDashboard…); empty stubs until Supabase
lib/
  format.ts           money ($1.2M / $10.91M / $500K), moneyFull, relative time ("3d ago")
  device.ts           isLowEnd(navigator): few cores / little memory / Save-Data → globe still
  date.ts             ISO ↔ Date, thisMonth (local, not UTC), addDays/addMonths (clamped), 6-week month grid for DatePicker
  form.ts             toggle, digits/grouped (money inputs), focusFirst (first invalid control)
  startupDraft.ts     wizard steps, per-step validation, parseAmount
  useFakeSave.ts      700ms "Saving…" then a confirmation; replace with Supabase writes
  validation.ts       email regex, password rules
types.ts              Startup, User, Role (screen-specific types live in their data file)
```

## Routes
| Path | Page | Layout | Role |
|---|---|---|---|
| `/` | Home | Public | public |
| `/login` `/signup` `/forgot-password` `/verify` | Auth | Auth | public |
| `/startups` | Browse | Public | investor |
| `/startups/:id` | StartupDetails | Public | investor |
| `/startups/:id/offer` | Offer | own header (no layout) | investor |
| `/deals/:id` | DealRoom | App | founder, investor |
| `/founder` | FounderDashboard | App | founder |
| `/investor` | InvestorDashboard | App | investor |
| `/admin` | AdminConsole | App | admin |
| `/notifications` | Notifications | App | all (session role) |
| `/settings` | Settings | App | all (session role) |
| `/investor/profile` | InvestorProfile | App | investor |
| `/founder/startup` `/founder/startup/new` | StartupWizard (edit / create; `?step=`) | App | founder |

Sign-up role preselection uses a query param: `/signup?role=founder`.
Role guards are not enforced yet. The "Role" column is the workspace a route shows, not a permission. Opening `/founder`, `/investor` or `/admin`, or using the sidebar's "View as" switcher, selects that demo workspace (`viewRole`); it never signs anyone in.

## State
- **Session:** `SessionContext` holds two separate things. `user` is the mock signed-in user: only the login form's `logIn()` sets it, and it drives the public top bar's logged-in/out state. `viewRole` is the demo workspace (founder | investor | admin): role routes and "View as" set it, and the sidebar persona, Notifications and Settings read it, and key their state on it, so switching workspaces resets them in the same render, even if the navigation is interrupted. `viewRole` is never identity and grants nothing.
- **Per screen:** local state exactly as listed under "State management" in the handoff README. Browse filters live in URL search params so results can be linked.
- **Derived values** (filtered rows, post-money, in-range checks) are computed during render, not stored.

## Design tokens
`index.css` maps the handoff's tokens into a Tailwind v4 `@theme` block:
- Colours: `--color-ink-950…800`, `--color-blue-700/400/300/100`, `--color-danger`, `--color-signal`, `--color-link-hover`. Text and borders use `white/<opacity>` utilities (`text-white/64`, `border-white/14`).
- Fonts: `--font-sans: Geist…`, `--font-mono: 'Geist Mono'…`.
- Radius: the default `rounded-[10px]` gets a token (`--radius-ui: 10px`), plus 12px, 6px and 4px.
- Easing: `--ease-ui: cubic-bezier(.22,1,.36,1)`.

The handoff's Lunetra token files under `docs/.../_ds/` are reference only. Where they conflict with the handoff README (for example pill radii), **the README wins**.

## 3D globe
`Globe.tsx` dynamically imports `universe.js` (copied into `src/vendor/`) only on Home, in `requestIdleCallback` after first paint, so it registers `<vn-universe>` there. Load `three@0.160` from npm, not from a CDN. Rendering pauses when the globe is off-screen (IntersectionObserver), the tab is hidden, or the scene has faded out past the scroll story. A paused globe schedules no `requestAnimationFrame` at all; scroll, resize, visibility and intersection changes wake it, and a frame is never scheduled twice, so there is at most one loop. The tracked section (`track`) is looked up once and only re-queried if it leaves the DOM. No idle motion under `prefers-reduced-motion`. Overlay labels, cards and tooltips are built with `createElement` and text nodes, so record names (Supabase data later) can never become markup. DPR is capped at 1.5. Weak devices (`lib/device.ts`) and browsers without WebGL2 get `public/globe-still.webp` instead.

**Home opening** (once per session, `sessionStorage`): the hero text entrance is CSS only (`--animate-hero-*` in `index.css`, scoped by an `.intro` class on Home's root); the globe's converge and dolly run inside its render loop from an `intro` attribute. Rebuild the still if the globe's resting framing changes: one settled 1440×900 frame under reduced motion, flattened on the ink with the glow, WebP ≤ 60 KB.

## Backend: Supabase (planned)
- **Auth:** Supabase email + password. A `profiles` table holds each user's role (founder | investor | admin). Access comes from that role through RLS, never from the URL or the demo's `viewRole`. Client-side route guards are only UX; RLS and Storage policies are the authorization.
- **Data:** Postgres tables for startups, offers, deals, messages, meetings, documents and reviews. Access rules are row-level security policies, not app code.
- **Files:** a Storage bucket for Deal Room documents. Access text ("After first contact", "In Deal Room only") maps to bucket policies. Upload types and sizes checked in the browser (photos and logos: JPEG/PNG/WebP up to 2 MB; pitch deck: PDF up to 20 MB) must also be enforced by the bucket policies, since client checks can be bypassed.
- **Live updates:** Supabase Realtime for Deal Room messages and notifications.
- **Client:** `@supabase/supabase-js`, created once in `lib/supabase.ts` from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `web/.env.local` (never committed; copy `web/.env.example`). Only the anon key: anything `VITE_` ships in the bundle, so the `service_role` key never goes in `web/`.
- **CSP:** `vite.config.ts` injects a `Content-Security-Policy` `<meta>` into the production build only (the dev server needs inline HMR scripts). Everything is `'self'`, plus `blob:` images for the photo and logo previews. When Supabase lands, add its URL to `connect-src` (`https://<project>.supabase.co` and `wss://` for Realtime), and send the same policy plus `frame-ancestors 'none'` as a hosting header.

Until then, the `api/` functions are the seam. Keep their signatures async and return the `types.ts` shapes, so the switch to Supabase stays inside `api/`. Role guards on routes come with real auth.

## Assets
- **Logo:** `web/public/logo.svg`, white on transparent. Use it as `<img src="/logo.svg" alt="VenNext">` wherever the "VenNext" wordmark appears (top bar, auth header, sidebar). Size it by height and check it against the screenshots. The viewBox (990×552) may include padding around the mark.
- **Still to come:** startup logos and team photos. Until then, use initials tiles and striped placeholders, like the prototype.
