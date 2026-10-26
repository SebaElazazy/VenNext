# Worklog

A dated record of what was done and why. Newest first. Add an entry whenever you finish a meaningful piece of work. Keep the "why" — the code and git history already show the "what".

---

## 2026-10-26 — Pre-commit review
- Fixed the sidebar's "View as" switcher so selecting a workspace also updates the shared mock session. The sidebar identity, Notifications and Settings now follow the selected founder, investor or admin role instead of retaining the previous login role.
- Fresh verification: web build and lint pass; the separate Design System production build passes.

## 2026-10-26 — Notifications, Settings, Design System site, bundled globe data
Owner decisions: build simple Notifications/Settings pages, put the Design System site in `design/`, bundle the globe data, and leave Supabase for later.
- **`/notifications`:** list for the session role (founder and investor copy from existing fixtures; admin items generated from the review queue). All / Unread filter, mark all read, each row links to its deal room, offer or startup.
- **`/settings`:** profile, password (live rules) and notification-preference switches, with the same validation and "Saving…" pattern as Auth. Nothing is persisted yet; emails are placeholders. The sidebar links and the investor's "Edit preferences" now point to these routes.
- **`design/`:** separate Vite app on port 5174. It imports components from `../web/src` through an `@web` alias and dedupes React so there's one copy at runtime. Tailwind scans `web/src` and reuses web's `@theme`. Token swatches are parsed from web's `index.css`, so new tokens appear automatically. Not shipped with the product.
- **Globe:** land outlines come from npm (`world-atlas`, `topojson-client`) instead of jsDelivr. Verified with all third-party requests blocked: globe renders, no requests leave the site.
- Checks: web and design builds pass, lint clean, axe-core finds 0 violations across 22 page states.

## 2026-10-26 — Polish pass (TASKS section 4) and lazy routes
- **Route-level lazy loading:** each page is its own chunk; main bundle 410 kB → 265 kB. `Suspense` sits inside each layout so the top bar / sidebar stay on screen while a page loads. `ScrollManager` retries `#hash` targets for ~1s because the page may not be mounted yet. Raised `chunkSizeWarningLimit` to 800 kB for the lazy three.js chunk (Home only).
- **Accessibility:** axe-core WCAG 2.1 AA scan over 20 page states. One violation (bell's accessible name didn't contain its visible badge count); fixed to "Notifications, 4 new". Keyboard tab-through on six pages: every stop has a visible focus indicator.
- **Collapse widths:** every route at 1100px and 860px, no horizontal scroll. Fixed KPI dividers in the 2-column layout below 900px (cells starting a row had a stray left rule); admin's 3-column rule now only applies between 900 and 1200px.
- Tools (Playwright, axe-core) live in the session scratchpad, not in the repo.

## 2026-10-26 — Weekdays corrected to the 2026 calendar
- The handoff copy used 2025 weekdays. Kept the dates (the fixtures, timeline and admin relative times depend on them) and fixed the weekdays: 3 Oct → Sat, 6 Oct → Tue, 7 Oct → Wed ("Wednesday, 7 October", "Wed 14:00"), 8 Oct → Thu. Omar's message now says "Wednesday's call".
- **Why:** owner confirmed the change. Note this departs from the handoff's approved copy.

## 2026-10-26 — Removed the Home step bar
- Deleted the floating "Discover · Evaluate · Connect · Offer · Deal" bar at the bottom of Home's scroll story, plus the scroll-tracking hook that only it used. Requested by the owner.

## 2026-10-26 — Removed the Design System page
- Deleted `pages/DesignSystem.tsx`, the `/design` route and the "Design system" footer link on Home.
- **Why:** it's a dev-only tool and shouldn't ship in the product. It will be its own separate site later (tracked in TASKS).

## 2026-10-26 — Audit of the frontend build

See [Audit results](#audit-results-2026-10-26) below.

## 2026-10-26 — Logo only in headers
- Removed the "VenNext" text next to the logo in every header (public top bar, auth header, dashboard sidebar, offer flow). The shared `Logo` now renders only `/logo.svg` at 24px tall with `alt="VenNext"`.

## 2026-10-26 — All screens built (TASKS sections 1–3)
**Foundation (built first, so all screens share conventions)**
- `index.css`: Tailwind v4 `@theme` with the handoff tokens. The default Tailwind colour palette is removed (`--color-*: initial`) so only design-system colours can be used.
- Geist + Geist Mono from Google Fonts in `index.html`.
- `types.ts`, `lib/format.ts` (`money`, `moneyFull`, `relativeTime`), `lib/validation.ts`, `api/startups.ts`, `session.tsx` (mock user per role).
- `data/startups.ts`: the 16 startups generated from `Browse Startups.dc.html`.
- Shared components: Button, Field/Input/Select/Textarea, Checkbox, Radio/RadioCard, Switch, Status/VerificationStatus, and `ui.tsx` (Tag, Avatar, CountBadge, IconButton, Segmented, Tabs, Logo).
- Layouts: PublicLayout, AuthLayout, AppLayout. Route table with scroll-to-top and `#hash` scrolling.
- Logo: cropped the viewBox of `public/logo.svg` to the "VN" mark (the source had a 990×552 canvas with the mark in the middle) and made it white for the dark UI.

**Screens (built by six parallel agents, each owning its own files)**
- Auth (login, sign-up, forgot, verify) + `/design` specimen page.
- Browse + Startup details.
- Investment offer (compose → review → sent → counter, `?stage=` deep links).
- Deal Room (four tabs via `?tab=`, slot picker, notification dropdown).
- Founder, investor and admin dashboards.
- Home + 3D globe (`vendor/universe.js` adapted from the handoff: three.js from npm, lazy-loaded, pauses off-screen, honours reduced motion).

**Integration fixes after the agents finished**
- Home top bar now floats in a rounded container like the prototype.
- Switch track was a pill; now 10px radius.
- Field labels are regular weight to match the prototype.
- Sidebar user name no longer wraps mid-word.
- Browse "Sort" used a native select arrow; now the shared Select with the custom chevron.

**Decisions made while building**
- Where the prototype conflicts with the binding rules in `AGENTS.md`, the rules win: sentence case instead of ALL-CAPS, no pill shapes, Geist Mono only for IDs/codes/timestamps, no meaningful text below .58 opacity, status always a dot plus a label.
- Sidebar links follow the README's "exactly these links" list, not the prototype's slightly different set.
- Admin user is "Reem Khalil · Review lead", investor "Layla Haddad · Meridian Gulf Partners", founder "Omar Al-Rashid · Qafla", all from the prototypes.
- Visual checks used a headless Chromium kept in the session scratchpad, not in the repo.

## 2026-10-26 — Docs and decisions
- Wrote `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE.md`, `docs/TASKS.md`; `README.md` at the root.
- Decisions from the owner: backend is Supabase (later), owner supplies assets, no route guards yet, `/design` is an internal route (later reversed: moved out of the app). All Markdown lives in `docs/` except `README.md`, `AGENTS.md` and `CLAUDE.md`.
- Stack is React, not the Angular the handoff assumed.

## 2026-10-26 — Scaffold
- Vite + React 19 + TypeScript in `web/`, Tailwind v4 via `@tailwindcss/vite`. Removed the Vite demo assets.
- Owner installed `react-router` and `lucide-react`, and added `public/logo.svg`.

---

## Audit results (2026-10-26)

**Method**
1. Automated checks for the binding rules (pill radii, ALL-CAPS, opacity below .58, stray hex colours, glass/gradients outside Home, lime outside charts).
2. Three independent read-only code reviews, split by area, each told to verify findings in the code before reporting.
3. Fixes re-verified with build, lint, a screenshot pass over every route and a scripted click-through of each fixed bug.

**Fixed**
| Area | Problem | Fix |
|---|---|---|
| Globe (high) | Leaving Home never released the WebGL context or GPU memory; ~16 Home visits would hit the browser's context limit | `disconnectedCallback` disposes geometries, materials and the renderer and forces context loss. Verified: 20 Home ↔ Browse round trips, 1 canvas, no context warnings |
| Startup details | Every startup except Qafla showed Qafla's three "Verified" checks and a "Message Omar" button, even when its status was "Changes requested" | Unverified startups show their real status and no checks; the message button only shows for Qafla (the only one with a rep and deal room in the fixtures) |
| Auth | A pending fake request could still navigate after you switched pages (submit login, click "Create account" → redirected away) | Timer cancelled on route change and unmount |
| Offer | Equity 0% or over 100% produced negative valuations ("$-1200K"); money rounded to 1 decimal ($10.91M → $10.9M); $999,600 showed "$1000K" | Guard shows "—"; `money()` keeps up to 2 decimals and switches to M from $999.5K |
| Offer | Focus was lost when a stage changed (the clicked button unmounts) | Focus moves to the new stage heading |
| Browse | `?sort=constructor` / `?amt=toString` reached object lookups; unknown values showed empty chips | Only known keys are accepted (`Object.hasOwn`) |
| Deal Room | Tabs had tab roles but no arrow-key behaviour; notifications popup claimed to be a menu and stayed open when tabbing away; Timeline count said 9 for 7 events; "View notes" was a dead `#` link | Roving tabindex + Arrow/Home/End; popup is a labelled dialog that closes on blur; counts come from the data; dead link replaced with "Notes coming soon" |
| Founder dashboard | "Pending" and "In negotiation" KPIs were hard-coded and didn't change when you rejected an offer | Counted from state |
| Admin console | Re-clicking the selected row wiped a draft note; rows announced as toggles; decisions announced twice; "+ Add category" was a focusable no-op | Guard on re-click; `aria-current`; one live region; button disabled |
| Shared | `Segmented` claimed radio semantics without arrow keys; unused `Tabs` had the same issue; helper text wasn't linked to inputs | `Segmented` uses `aria-pressed`; `Tabs` deleted; `aria-describedby` points at error or helper |
| Spec | Home step box 20px radius; log-out button 8px; password Show/Hide 8px; countdown, section and row numbers at .50 opacity; globe tooltip in Geist Mono | 12px / circle / 10px; .58; Geist |
| Perf | Globe renderer kept `preserveDrawingBuffer` (prototype thumbnail setting) | Removed |

**Not fixed (by design or needs a decision)**
- **Weekdays in the copy:** the handoff dates matched 2025, not 2026. Fixed afterwards at the owner's request (see the weekdays entry above).
- **Sidebar "Notifications" / "Settings"** link to `#notifications` / `#settings`, which don't exist on every dashboard. Needs a Notifications and Settings page (tracked in TASKS).
- **Founder "Accept"** goes to the investor offer flow's counter stage, as in the prototype. A founder-side accept screen doesn't exist in the handoff.
- **Mobile (<900px) details:** KPI dividers at 2 columns and the investor sent-offers action column. Mobile is out of scope.
- **Blue on the top industry bar (admin) and latest sparkline bar (founder):** kept as in the prototype; arguably "selection/current", not decoration.

**Process note:** some fixes made with in-place `sed` weren't picked up by Vite's file watcher, so the browser kept stale modules until the files were rewritten. If a change doesn't show up in the dev server, re-save the file.
