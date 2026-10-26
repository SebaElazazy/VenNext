# Architecture

## Overview
A single-page React app in `web/` that implements the 10 screens of the VenNext design handoff. For now every screen reads typed fixture data through a thin `api/` layer, so a real backend can replace it later without touching the screens.

```
Browser ──► React Router ──► Layout (Public | App) ──► Page ──► components/
                                                        │
                                                        └──► api/*.ts ──► data/*.ts (fixtures today, HTTP later)
```

## Stack
| Concern | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript | The owner's choice (the handoff assumed Angular; see AGENTS.md) |
| Build | Vite 8 | Already scaffolded |
| Styling | Tailwind v4, tokens in `@theme` | One source for tokens, no config file |
| Routing | `react-router` (declarative `<Routes>`) | Standard; 10 routes |
| Icons | `lucide-react` | The handoff specifies Lucide geometry |
| State | `useState` / `useReducer` + one `SessionContext` | Screens are mostly independent; no store needed |
| Globe | `docs/.../universe.js` (`<vn-universe>`) + `three` | Already written; wrap it, don't rewrite it |
| Fonts | Geist, Geist Mono (Google Fonts) | From the spec |

Not chosen yet: a form library, a data-fetching library, a test runner. Add them when a real need shows up (for example, when the backend arrives, consider TanStack Query).

## Folder structure (`web/src`)
```
main.tsx              entry; BrowserRouter + SessionProvider
App.tsx               route table
index.css             @import "tailwindcss" + @theme tokens + base styles (focus ring, font smoothing, reduced motion)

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

components/           shared UI, added only once 2+ screens use it
  Button.tsx          primary | secondary | link; loading state
  Field.tsx           label + input/select/textarea + helper/error
  Checkbox.tsx, Radio.tsx, RadioCard.tsx, Switch.tsx
  Status.tsx          dot/icon + text label
  Tag.tsx, Tabs.tsx, Segmented.tsx, IconButton.tsx, Avatar.tsx
  Globe.tsx           lazy wrapper for <vn-universe>

data/                 typed fixtures copied from each .dc.html renderVals()
  startups.ts, offers.ts, deals.ts, users.ts, reviewQueue.ts
api/                  async functions over the fixtures (getStartups, getStartup(id), sendOffer…)
lib/
  format.ts           money ($1.2M / $500K), dates, relative time ("3d ago")
  validation.ts       email regex, password rules
types.ts              Startup, Offer, Deal, User, Role…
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

Sign-up role preselection uses a query param: `/signup?role=founder`.
Role guards are not enforced yet. The sidebar's "View as" switcher just navigates to that role's dashboard.

## State
- **Session:** `SessionContext` holds `{ user, role }` (mocked) and drives the top bar's logged-in/out state and the sidebar footer.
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
`Globe.tsx` dynamically imports `universe.js` (copied into `src/vendor/`) only on Home, so it registers `<vn-universe>` there. Load `three@0.160` from npm, not from a CDN. Pause rendering when the globe is off-screen (IntersectionObserver) and when `prefers-reduced-motion` is set.

## Backend (future)
Not designed yet. The `api/` functions are the seam: keep their signatures async and return the `types.ts` shapes, so swapping fixtures for `fetch` is local to `api/`. Auth, file storage for Deal Room documents, and messaging are the open questions.
