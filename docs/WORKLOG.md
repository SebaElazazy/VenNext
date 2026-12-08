# Worklog

A dated record of what was done and why. Newest first. Add an entry whenever you finish a meaningful piece of work. Keep the "why" — the code and git history already show the "what".

---

## 2026-12-03 — Fix reference-data routes and investor profile bootstrap
- **Why:** the frontend requested `/api/v1/reference-data/...` while ASP.NET generated `/api/v1/ReferenceData/...`, and newly registered investor accounts had no investor-profile row.
- **Routes:** made the ReferenceData controller route explicit so categories and countries resolve at the paths the frontend already uses.
- **Investor accounts:** profile creation now creates the corresponding empty investor profile; retrying profile creation also repairs an existing investor account with a missing subprofile. The investor profile endpoint's 404 remains the expected not-yet-saved state for existing accounts until the user saves a section.
- **Checks:** pending.

---

## 2026-12-03 — Add least-privilege API database access and RLS
- **Why:** Supabase Auth login succeeded, but the API returned 500 because the application schema was not migrated. Applying the schema without a runtime role and row policies would leave the API dependent on the database owner.
- **Database access:** added a `vennext_api` role and row policies for profiles, startups, offers, deals, files, notifications and related rows. The API now sets JWT-verified user id, role and suspension state transaction-locally, derives authorization claims from the database profile, and rejects owner-role runtime connections.
- **Existing Auth accounts:** login can create a missing application profile from validated signup metadata after the backend schema is provisioned; role values from editable metadata remain restricted to Founder/Investor.
- **Setup and safety:** documented separate migration-owner and API-runtime connections in `backend/docs/RLS_SETUP.md`. The migration has not been applied to Supabase, and the API remains stopped until the non-owner runtime login is provisioned. The exposed Auth session should be revoked and the shared database password rotated by the owner.
- **Checks:** backend solution build succeeded with three existing nullable warnings in `EfUserProfileRepository.cs`; application tests passed 26/26; EF generated the migration SQL without applying it. No Supabase migration or database write was performed.

---

## 2026-12-03 — Restore signup data from Supabase Auth
- **Why:** confirmation links can open in a new tab where `sessionStorage` from the signup tab is unavailable, preventing creation of the application profile after email verification.
- **Registration flow:** the verified Supabase session's user metadata now supplies the original signup fields to the backend profile request; incomplete or unsupported metadata fails visibly rather than submitting an invalid profile.
- **Confirmation messaging:** removed the inaccurate six-digit-code claim and clarified that email delivery is handled by the configured Supabase Auth provider, without presenting provider acceptance as proof of delivery.
- **Checks:** frontend build passed; Vitest 35/35; Playwright 1/1; lint passed with 8 existing warnings. Backend Release solution build passed with 0 warnings; application tests passed 22/22. No signup, email send, authenticated API operation, or database write was performed.

---

## 2026-12-03 — Persist Admin console actions
- **Why:** review decisions and category creation previously changed only page-local state, while the dashboard response omitted fields that the Admin UI assumed existed.
- **Admin actions:** review decisions now POST to the existing Admin review endpoint, and the decision/status line changes only after success. Category creation calls the authenticated categories endpoint and updates the list only after the returned category is validated. Errors remain visible; the UI no longer claims the representative was notified when no notification is sent.
- **Dashboard data:** the backend now returns database-derived category startup/offer counts, offer monitoring with latest-version amounts, review checks and report statuses. The startup listing query includes the owner and checks required by this admin view. The frontend maps the response to the existing screen model and distinguishes dismissed reports from resolved ones.
- **Checks:** frontend build passed; unit tests 33/33; E2E 1/1; lint passed with 8 warnings in existing files. Backend Release solution build passed with 3 existing nullable warnings in `EfUserProfileRepository.cs`; application tests passed 22/22. No authenticated Admin session was available, so no Admin write was performed or live-verified. The running API was not restarted for these new changes.

---

## 2026-12-03 — Enforce private Storage upload limits
- **Why:** the private `vennext-files` bucket only allows JPEG, PNG, WebP and PDF up to 20 MiB, while Deal Room accepted larger XLSX/DOCX files that Storage would reject.
- **Frontend:** added per-folder validation before Storage access; Deal Room now accepts only PDF files up to 20 MiB and reports the supported limit.
- **Backend:** file metadata registration and deal association now enforce the same folder-specific MIME and size restrictions. The private bucket and its policies were not changed.
- **Checks:** frontend build passed; unit tests 29/29; available E2E test 1/1; lint completed with 8 warnings; backend Release build passed with 3 existing nullable warnings and backend tests passed 21/21. The Debug build passed after the approved API restart. `git diff --check` still reports a pre-existing trailing blank line in `web/src/pages/Auth.tsx`, which was not changed.

---

## 2026-12-03 — Backend integration stabilization
- **Why:** investor profile refreshes and dashboard values must reflect persisted backend records, while unsupported data must not be presented as real.
- **Investor profile:** first save now creates the missing investor profile through the existing authenticated upsert endpoint. Replacing preferred industries no longer clears expertise (and vice versa); the update is read back before the frontend confirms success. Lookup data must be available before a form submits replacement lists.
- **Startup details:** replaced the incompatible backend-DTO cast with explicit field mapping, retained 404 as not found, and surfaced other API failures. Unsupported offers, committed totals, use-of-funds, verification checks and signed document downloads now remain unavailable instead of using fabricated values.
- **Favorites and dashboards:** Browse and Startup Details now load and mutate favorites through the investor-only API; favorite state changes only after API success. Investor dashboards use persisted preferences, offers and favorites, and keep unavailable matching/history/committed totals null. Founder view totals use the existing daily view records.
- **Auth and storage:** backend role claims are derived from the user profile rather than token-provided application-role claims. Upload paths now put the authenticated user UUID in the first storage folder segment required by the existing private-bucket policy; no policy or bucket setting was changed.
- **Checks:** frontend build passed; Vitest 25/25 across 8 files; Playwright 1/1 available test; lint completed with 8 warnings (existing React Fast Refresh, hook/ref, and Auth warnings); backend solution build passed with 3 existing nullable warnings; backend tests 15/15. No live authenticated write/read-back was performed, no migration or SQL ran, and no Git state was changed.
- **Remaining blockers:** live API/database role and RLS behavior remain unverified; profile-table policies were absent in the earlier read-only inspection. The deployed bucket's file-size/MIME limits do not match deal-file acceptance, and signed downloads require an authorized signing mechanism that is not confirmed in configuration. Approval is required before changing policies or bucket settings.

## 2026-11-27 — .NET 10 backend complete (replaces planned Supabase backend)
- **Why:** the owner asked to complete the project; the existing .NET Domain model was complete but the Application and API layers were empty stubs, so the backend could not serve the frontend.
- **Application layer (`VenNext.Application`):** DTOs for startups (with Canvas/Plan/Financial/Terms sections), offers (with versions), deals (with messages, events, files, meetings, slots), user/investor profiles, categories, countries, notifications, dashboards, admin; service interfaces + implementations for `IStartupService`, `IOfferService`, `IDealService`, `IProfileService`, `IReferenceDataService`, `INotificationService`, `IDashboardService`, `IAdminService`; repository interfaces including generic `IRepository<T,TKey>` plus `IStartupRepository`, `IOfferRepository`, `IDealRepository`, `IUserProfileRepository`, `INotificationRepository`, `ICategoryRepository`, `ICountryRepository`, `IReportRepository`.
- **Infrastructure layer (`VenNext.Infrastructure`):** EF Core repositories (`EfStartupRepository`, `EfOfferRepository`, `EfDealRepository`, `EfUserProfileRepository`, `EfNotificationRepository`, `EfCategoryRepository`, `EfCountryRepository`, `EfReportRepository`) sharing the scoped `AppDbContext`; `DependencyInjection.AddInfrastructure` now registers repositories alongside `AppDbContext`.
- **API layer (`VenNext.Api`):** controllers `StartupsController`, `OffersController`, `DealsController`, `ProfilesController`, `ReferenceDataController`, `NotificationsController`, `DashboardsController`, `AdminController` — all under `api/v1/`, with JWT Bearer auth (Supabase ECDSA Sha256), policies `FounderOnly`/`InvestorOnly`/`AdminOnly`, `app_suspended` check, and existing `PingController`/`TestController` preserved.
- **Frontend wiring:** `web/.env.example` gained `VITE_API_URL`; new `web/src/lib/apiClient.ts` (fetch with bearer token) and `web/src/lib/sessionToken.ts` (localStorage token); all 7 `api/*.ts` stubs now call backend endpoints instead of returning empty data.
- **Checks:** `dotnet build VenNext.Backend.slnx` → 0 warnings, 0 errors.

---

## 2026-10-28 — Fully responsive from 360px
- **Why:** the owner wants the site 100% responsive. Mobile was out of scope before, and AGENTS.md now says "fully responsive from 360px up", with desktop still pixel-for-pixel.
- **Approach:** phone-only variants (`max-[640px]:`, plus the existing 1200/900px collapse points) instead of changing base classes, so 1280–1440px renders as before. Each screen was pixel-diffed at 1440 before and after. The only difference is anti-aliasing on the investor favourites star.
- **App sidebar:** below 900px it's a 64px sticky bar with a Menu button. The panel (View as, nav, Find startups, account) closes on Escape (focus back to the button), on an outside click and after navigating, the same as the public Menu.
- **Screens:**
  - **Founder "Compare offers" and investor sent offers:** stack per offer or row below 900px.
  - **Deal Room:** the tabs scroll inside their own bar, the timeline date sits above each event, and the files show as blocks. The header stops sticking and the notification popover fits the width.
  - **Startup details:** the facts row is 2 columns, and the pillars stack.
  - **Home:** the hero and closing buttons stack, and the raising rows are compact.
  - **Wizard:** the step nav is a scrolling row that keeps the current step centred.
- **Components:** 40px phone tap targets on checkboxes, radios, Switch, Segmented and DatePicker days, plus a new phone-only `tap` utility for text links. Select `md`/`sm` use 16px text on phones so iOS doesn't zoom.
- **Lint:** restored the `exhaustive-deps` suppression in `lib/useApi.ts`, which the comment strip had removed.
- Checks: build passes; lint has the 4 known warnings; `npm test` 41/41; `npm run test:e2e` 126/126 (new `responsive.spec.ts`: menu bar behaviour and a sideways-scroll sweep).

## 2026-10-28 — Mock data removed; tests local-only
- **Why:** the owner is moving to Supabase and wants no mock data in the app.
- **App:** `data/` now holds only types and fixed reference lists. Every record (startups, the Qafla profile and draft, the DR-0419 deal, offers, dashboards, notifications, the admin queue, Layla's investor profile, the persona users) is gone. Screens load through async `api/` functions (`startups`, `startupProfiles`, `offers`, `deals`, `dashboards`, `notifications`, `profiles`) via the new `lib/useApi.ts`. Each returns empty data with a `ponytail:` comment until Supabase. Screens show empty or "not found" states. The session has no built-in users: log in builds the user from the form (email local part, or the sign-up name and org). The sidebar drops the Deal rooms, Messages and Meetings links and their badge counts (no list pages yet), and Home drops the fake platform metrics. The globe and the Home Deal Room card are still illustrations.
- **Sidebar footer:** a long name overlapped the log-out icon (`whitespace-nowrap`, no truncation). The name and org now truncate, with the full name in `title`.
- **Tests:** `e2e/mockApi.ts` swaps the dev server's `src/api/*.ts` modules for test data (from the old fixtures), so the interaction tests still cover the Deal Room, offer counter, review panel and the rest. New tests cover the empty defaults, and `routes.spec.ts` runs the axe scan both with data and without. `e2e/`, `playwright.config.ts` and `src/**/*.test.ts` are git-ignored at the owner's request (local only), which blocks CI for now.
- Checks: build passes; lint has the 4 known warnings; `npm test` 41/41; `npm run test:e2e` 120/120.

## 2026-10-28 — Before-backend security items: CSP, env template
- **CSP:** a small plugin in `vite.config.ts` adds a `Content-Security-Policy` `<meta>` to the production build only, because the dev server injects inline HMR scripts that `script-src 'self'` would block. The app needs nothing beyond `'self'`: no eval, workers, inline styles or remote requests (fonts are self-hosted). The one exception is `img-src blob:`, for the investor photo and wizard logo previews (`URL.createObjectURL`). Checked with a throwaway Playwright run against `vite preview`: 15 routes (Home given 4s for the globe) plus a photo upload, no violations or page errors; an injected inline script did get reported, so the check works. No permanent test, because the e2e suite runs on the dev server, which has no CSP.
- **Env:** `web/.env.example` lists `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` with a warning to keep `service_role` out of `web/`. The root `.gitignore` already lets only `.env.example` through.
- **Still open in that section:** session checks and RLS, and the Storage bucket's type and size limits. Both need the Supabase project.

## 2026-10-28 — Review follow-ups: stale workspace state, test isolation, suite reliability
- **Stale role state:** Settings and Notifications copied the role's fixtures into `useState` once, at mount. When "View as" changed `viewRole` while the page stayed mounted (dashboards are lazy routes, so a quick click back to Settings interrupts the navigation), the sidebar showed the new role over the old role's form or list. Both pages now render an inner component keyed on `viewRole`, so the state is rebuilt in the same render that sees the new role, with no frame of stale data. The regression tests hold the founder dashboard's module request so the interruption happens on every run, with no timing involved.
- **Env stubs:** the `TZ` stubs were set at file top level and never restored. They now live inside the tests that need them, and `unstubEnvs: true` (vite.config.ts) restores them before every test. A new test checks that `TZ` is back between tests; it fails with `unstubEnvs` off and passes in shuffled order.
- **Globe spec:** it replaced `window.requestAnimationFrame` and asserted on page-wide rAF activity. It now watches only the globe: it wraps that instance's `renderer.render` (recording `document.timeline.currentTime`, so two loops would show as two draws in one frame), counts reads of `#narrative` on that element, and reads the element's pending-frame id. Coverage is the same (fade, hidden tab, plus a new off-screen case, wake-up, no duplicate loop), plus a new unmount test: after leaving Home the element is dead, nothing is pending, and wake events draw nothing.
- **CI globe capability:** live-globe specs now override the browser's reported cores, memory and Save-Data setting before app startup. This keeps lifecycle coverage deterministic on constrained CI runners, while the separate weak-device test still verifies the still-image fallback.
- **Dev server:** Playwright reused whatever answered on 5173 (often a plain `npm run dev`, possibly from another checkout). It now starts its own server on 5180. Reuse is opt-in with `PW_REUSE_SERVER=1`, and without it an occupied port fails with "already used" (checked).
- **Reliability:** an A/B run showed tracing was the contention: `trace: 'retain-on-failure'` records every test, and the full suite took 2.0–2.7 min with "Tearing down context exceeded 30000ms" failures in 2 of 3 runs, against 36.7s with tracing off. Now `trace: 'on-first-retry'` and a fixed `workers: CI ? 2 : 4` (the default was 8 on this machine). Timeouts and retries are unchanged (CI keeps its existing single retry). The machine had other agents' processes running during these runs.
- Checks: `npm run build` passes; `npm run lint` passes with the four known Fast Refresh warnings (`session.tsx` ×2, `Button.tsx`, `Field.tsx`); `npm test` 41/41; `npm run test:e2e` 107/107 in each of the last 4 runs (about 38s), plus `--repeat-each=2` 214/214 and `CI=1` 107/107 with no retries used.

## 2026-10-28 — Review fixes: globe loop, workspace vs. login, uploads, fonts
- **Why:** a code review found a globe render loop that never stopped, a URL-driven login, `innerHTML` sinks in the globe, a too-broad photo filter, a UTC month check, a "0 markets" thesis line and every font subset being shipped.
- **Globe loop (`vendor/universe.js`):** each frame used to schedule the next one before checking the pause, so it kept running at about 60fps (with a `querySelector` and a `getBoundingClientRect` each time) after the scene had faded out. Now a frame schedules the next only when it draws. Off-screen and hidden-tab pauses are checked before any layout read. A paused globe schedules nothing until a scroll, resize, `visibilitychange` or intersection change calls `_wake()`, which does nothing while a frame is pending, so there's at most one loop. The tracked `#narrative` is looked up once and only re-queried if it leaves the DOM. `disconnectedCallback` also removes the scroll and visibility listeners. Intro, reduced motion, scroll morphing and WebGL disposal are unchanged.
- **Globe overlays:** labels, the Qafla and Meridian cards and the hover tooltip are built with `createElement` plus text nodes (`append` / `replaceChildren` with strings), so record names from Supabase can't become markup. Same styles, same structure.
- **Workspace vs. login:** visiting `/founder`, `/investor` or `/admin` used to call `logIn()` with the role in the URL. The session now keeps the signed-in `user` (set only by the login form) separate from `viewRole`, the demo workspace that role routes and "View as" select. The sidebar persona, Notifications and Settings read `viewRole`. Investor profile and the startup wizard use their fixed fixture persona. The public top bar shows a name only after a real (mock) login. "View as" also sets `viewRole` on click, because a fast next click can interrupt the lazy route before its effect runs. This is demo plumbing, not authorization: Supabase RLS stays required.
- **Investor photo:** an explicit allowlist (`image/jpeg`, `image/png`, `image/webp`, like the wizard logo) replaces `image/*`, so SVG, GIF and other image types are rejected whatever the file name says. The 2 MB limit, preview, replacement, removal and object-URL cleanup are unchanged. The Storage bucket policy still has to enforce the same rules.
- **Thesis line:** with no markets ticked it said "across 0 markets". An empty market list now counts as incomplete and shows the existing "Complete the fields above…" message.
- **Founded month:** `new Date().toISOString().slice(0, 7)` is the UTC month, so in Cairo just after midnight on the 1st the current month was rejected as "in the future". The new `thisMonth(now?)` in `lib/date.ts` (local `getFullYear` / `getMonth`, via `toISOMonth`) is used for both the DatePicker `max` and `validateStep` (which takes an optional `now`).
- **Fonts:** `main.tsx` imports `@fontsource/*/latin-*.css`. The build now emits 8 font files (Latin WOFF2 plus the package's WOFF fallback for Geist 300/400/500 and Geist Mono 400) instead of 32 (cyrillic, cyrillic-ext, latin-ext, vietnamese and symbols2 subsets). The `index.html` preloads still resolve to the same hashed Latin WOFF2 files the CSS uses. Glyphs outside the Latin range (→ ↗ ■ ◌ ✓) were in none of the dropped subsets either, so they fall back to system fonts exactly as before.
- **Tests:** new `e2e/globe.spec.ts`: wraps `requestAnimationFrame` and counts layout reads of `#narrative`. It checks that rendering stops (0 rAF calls and 0 reads over 1s) after the scene fades and while the tab is hidden, that it restarts on scrolling back and on becoming visible, and that there is never more than one pending callback, even with repeated wake events. A hostile city label (`<img src=x onerror=…>`, swapped into the served module) renders as text with no `<img>` and no script run. `flows.spec.ts`: role routes and "View as" don't sign anyone in, Settings follows the selected workspace, and a mock login still signs in and survives "View as". `investor-profile.spec.ts`: clearing every market, plus SVG/GIF/BMP rejected (`accept` is the allowlist) with a PNG still previewing. Unit tests: `thisMonth` and `validateStep` at 00:30 on 1 Nov in `Africa/Cairo` (still October in UTC). Each new test failed before its fix.
- Checks: `npm run build` passes; `npm run lint` passes with the four known Fast Refresh warnings (`session.tsx` ×2, `Button.tsx`, `Field.tsx`); `npm test` 40/40; `npm run test:e2e` 104/104 in 4 of 5 full runs. One run, on a loaded machine (2.4 min instead of about 1 min), had 1 failure that wasn't captured and didn't recur. Repeated runs of the new specs: one uncaptured failure in an early ×4 batch, then 470 clean runs, including 200 with 8 workers.

## 2026-10-28 — Motion opportunities, reject confirm, header blur
- **Why:** a sweep for places that should animate (and many that shouldn't) found a few things that jumped into view, and a one-click irreversible action.
- **Entrances (`@starting-style`, transform + opacity):** the Deal Room notifications popover (150ms, grows from its top-right corner), each Offer stage (compose / review / counter, 240ms rise), the Browse "More filters" panel, and messages sent this session (the existing thread doesn't animate when you switch tabs). "Offer sent" is the one celebratory beat: heading, summary and actions rise 60ms apart using `hero-rise`.
- **Status text:** new shared `Fade` (`components/ui.tsx`) fades in save/submit confirmations (`SaveRow`, wizard) and the Admin decision line. The `role="status"` element stays mounted and only the keyed span inside re-mounts, so screen readers still announce the change.
- **Founder dashboard Reject now asks first** ("Reject this offer? {investor} will be notified." → Reject offer / Keep). It notifies the investor and can't be undone. Focus goes to Keep; Keep or Escape returns it to Reject; confirming moves it to the "Offer rejected" status.
- **Performance:** the Home bar's 18px backdrop blur now applies only once the bar frosts (after 40px). Before, it ran over the live WebGL globe every frame while the bar was transparent and the blur did nothing visible.
- **Deliberately not animated:** tabs, List/Cards, sidebar navigation (used too often); validation errors (must be instant); charts (data to read); filtered result lists (update on every change).
- **Tests:** the axe route scan now finishes every finite animation before auditing (previously only `hero-*`), so mid-fade opacities don't cause false contrast failures.
- **Bug found by the motion tests:** Tailwind v4 `translate-*` / `scale-*` set the CSS `translate` / `scale` properties, not `transform`, so every `transition-[…,transform]` list snapped its movement and only faded. That covered the press scale, entrance rises, Home bar slide, radio dot and the Investor dashboard card lift. All arbitrary lists now say `translate,scale`. (`transition-transform` was fine: in v4 it already includes them.)
- **Tests:** `e2e/motion.spec.ts` (18 tests) freezes the animation clock through CDP (`Animation.setPlaybackRate 0`) and checks each entrance on its first frame: what transitions, from where (`transform-origin`), the "Offer sent" stagger delays, that only new messages animate, and that status text arrives in the existing live region. It also checks settled states (press scale .97 / .95, radio dot from .5, progress bar `scaleX`, Home bar translate + blur, narrow menu clearing the bar) and reduced motion (fade only, no movement, no stagger). The axe route scan now finishes every finite animation before auditing. Fixed a pre-existing flake in `home-intro.spec.ts` (the still globe's `complete` is now polled).
- Checks: `npm run build` passes; `npm run lint` passes with the four known Fast Refresh warnings; `npm test` 39/39; `npm run test:e2e` 98/98, stable over repeated runs (touched specs ×4, home-intro ×8).

## 2026-10-28 — Motion polish pass
- **Why:** a design-engineering review found the app had no press feedback, a popover that popped in from nowhere, and a reduced-motion rule that also removed colour feedback.
- **Press feedback:** `buttonClass`, `IconButton` and the raw solid/bordered buttons and links in pages now get `active:scale-[.97]` (`.95` on round icon buttons), with `transform` added to their transitions.
- **Entrances:** the DatePicker popover (150ms, scales from its top-left corner), the narrow-screen menu, the Offer withdraw confirmation and the Admin "New category" form fade and rise in with `@starting-style` (Tailwind `starting:`). The Radio dot grows from `scale-50` + opacity instead of `scale-0`.
- **Cheaper properties:** the Home header now moves the bar with `translate-y` (300ms) instead of transitioning `padding` (600ms). The progress bars (Offer, Startup details, Founder dashboard) animate `scaleX` instead of `width`. The mobile menu offsets itself (`mt-5.5`) while the Home bar is unscrolled.
- **Consistency:** every bare `transition-colors` now uses `duration-200 ease-ui`; the Browse card hover went from 300ms to 200ms.
- **Reduced motion:** the global rule now limits `transition-property` to colour, background, border and opacity, and still removes every animation. So nothing moves, but state changes still fade.
- **Home intro:** the second wave (eyebrow, hairline, lead, legend, CTAs) starts at 640ms instead of 1000ms, so the CTAs settle at about 1.6s instead of 1.95s.
- Checks: `npm run build` passes; `npm run lint` passes with the four known Fast Refresh warnings; `npm test` 39/39; `npm run test:e2e` 81/81 (2 new in `e2e/motion.spec.ts`).

## 2026-10-28 — Home opening sequence
- **Why:** first impression on `/`. An entrance, not a loader: the hero is readable, scrollable and clickable from the first frame and ends pixel-identical to the existing hero.
- **What plays (first visit per browser session, `sessionStorage` flag `vn-intro-seen`):** the headline lines rise out of their own line boxes (150ms / 270ms, 1s each); the radial glow fades up (from 300ms); the eyebrow, hairline (draws with `scaleX`), lead, legend and CTAs rise 8px, 60ms apart (from 1000ms); all done by about 1.95s. The globe plays its own opening when it arrives: land dots settle from a larger, uneven shell onto the surface and the camera dollies in from 15% further out (1.4s, on its own clock that starts on its first drawn frame). It's driven by a `uIntro` uniform and the camera in the existing render loop: no new rAF loop, no geometry created, no React updates per frame.
- **Cut from the brief's choreography:** the one-off "capital arc" from an investor to a startup. It would arrive right as the headline lands, compete with it, and then have to disappear (the resting hero has no highlighted arc). The network's arcs and pulses fade in with the globe and the idle pulses already show capital moving. Also cut: the 400ms hold before the headline (the globe can't be on screen at 0ms because it loads after first paint, so the hold only delayed the message), so the sequence ends at ~1.95s instead of 2.4s.
- **Performance rules:** text animation is CSS only (`@theme inline` `--animate-hero-*` in `index.css`, transform and opacity, so it stays on the compositor). The headline first used `clip-path`, but that runs on the main thread and froze for about 240ms (4× throttled) while three.js boots, so it now uses `translateY` inside `overflow: hidden` line boxes. Those boxes are padded `.2em` (with matching negative margins, and `flex-col` so the margins don't collapse), so the `p` of "capital." isn't clipped. `universe.js` is imported in `requestIdleCallback` after first paint. DPR is capped at 1.5 (checked at 2× scale: arcs a touch softer, still sharp). Rendering also pauses on `document.hidden`. The CTAs drop their entrance on `:focus-within`, so a keyboard user sees them and their focus ring at once. Reduced motion: the existing global rule removes every animation, and the globe skips its intro.
- **Weak devices** (`lib/device.ts` `isLowEnd`: ≤4 cores, ≤4 GB, Save-Data) **and no WebGL2** get `public/globe-still.webp` (46 KB, one settled 1440×900 frame with the glow baked in, height-locked and centred so it sits where the live globe would). It scrolls away with the hero, so the scroll story runs without a globe there.
- **Kept, not changed:** sphere segments stay 96×72. At 64×48, 91k pixels changed (max delta 55/255 around the rim), so the diff wasn't invisible.
- **Also fixed:** CLS 0.003 → 0.00002 by preloading Geist 300 and 400 (the headline and nav reflowed when the fonts swapped in). The h1's accessible name was "Where foundersmeet capital."; a space between the line spans fixes it with no visual change.
- **Measured** (`vite build` + `vite preview`, Lighthouse 12 desktop, 3 runs each): before Perf 99–100, LCP 0.8s, TBT 30–90ms, CLS 0.003; after Perf 100, LCP 0.8s, TBT 30ms, CLS 0.00002. LCP is the lead paragraph text (the h1's first paint is masked), never the canvas. Initial JS for `/` (entry + Home route, gzip): 93.41 → 93.94 KB (+0.53); CSS 46.89 → 47.29 KB; `universe` still loads after `load`. Final hero at 1440px: 0 changed pixels against before, both under reduced motion and after the intro with the globe hidden. Frames, real Chrome with GPU, 4× CPU throttle, 2.4s after Home renders, 5 runs: median 22 dropped 60 Hz frames (before: 28), nearly all from the one-off globe boot task (about 240ms throttled).
- **Follow-up:** the globe boot (three eval, land mask, geometry, shader compile) is one long main-thread task; split it or move the land mask to a worker if lower-end desktops show jank.
- Checks: `npm run build` passes; `npm run lint` passes with the four known Fast Refresh warnings; `npm test` 39/39 (6 new); `npm run test:e2e` 79/79 (6 new in `e2e/home-intro.spec.ts`; the `/` axe scan now finishes the opening first), 5 consecutive clean runs.

## 2026-10-28 — BRD §7.2–7.3 Founder startup wizard
- **Why:** founders had no way to create or edit their startup profile (FR-006–013). Only the investor side of the profile existed.
- **Routes:** `/founder/startup` edits Qafla (prefilled from the Startup details fixtures). `/founder/startup/new` starts from a blank draft. The step lives in `?step=` so each step can be linked to.
- **Steps (BRD §14 founder pages as steps):** company information (FR-006), problem & solution (FR-009), team (FR-008), business model canvas, business plan and financial projection (FR-010), investment requirements & terms (FR-011), then review and submit with an optional pitch deck PDF (FR-012, FR-013). Editing is FR-007.
- **Behaviour:** the step rail shows "Complete" or "Incomplete" (dot plus label) for each step, and the header count ("6 of 7 steps complete") is `aria-live`. "Continue" validates the current step and focuses the first invalid field. "Save draft" never validates (§12.3 "save progress"). You can jump to any step from the rail. Submitting with an incomplete step shows a `role="alert"` listing the incomplete steps, and each one has a "Finish" link. A successful submit sets the status to "In review".
- **Files:** logo accepts JPG/PNG/WebP up to 2 MB (an allowlist, so SVG is rejected, per the security audit). Pitch deck accepts PDF up to 20 MB.
- **Qafla's draft:** the "Growth strategy" field is blank, which matches the dashboard's 80% "Business plan" row. So the edit flow shows "6 of 7" and submit is blocked until you fill it in.
- **Entry points:** a "My startup" link in the founder sidebar, each "Investment readiness" row on the founder dashboard (it opens that step), and "Add another startup" on the wizard header (§13.1 "My Startups").
- **Shared code:** `CheckGroup` moved to `components/Checkbox.tsx`, `MoneyInput` to `components/Field.tsx`, and `toggle`/`digits`/`grouped`/`focusFirst` to `lib/form.ts`, because a second screen now uses them. Step validation is in `lib/startupDraft.ts` (unit-tested).
- **Date picker:** the native date/month inputs drew a black calendar icon and an unstyled OS popup. They're replaced by a shared `components/DatePicker.tsx`, used for "Founded" (month mode, capped at this month) and the Offer's "Offer valid until" (date mode). It uses the field styling, a flat `ink-800` popover, blue only for the selected cell, and a hairline ring on today. Keyboard: arrows, Home/End, Page Up/Down, Enter, Escape (focus returns to the field). Out-of-range cells are `aria-disabled`. The header's year (and month, in date mode) is a button that switches to a 12-year (or 12-month) grid; picking a year or month switches back down. No new dependency. On Offer, the picker sits outside the `Unit` `<label>`, because a label around it would turn popover clicks into trigger clicks.
- **Conflicts and judgement calls:**
  - *Sidebar:* the handoff README fixes the sidebar links exactly. BRD §14 lists "My Startup" as a founder page, and this task asked for it, so the founder sidebar gets one extra link. The investor and admin sidebars are unchanged.
  - *§14 pages vs. one wizard:* Team, BMC, Business Plan, Financial Projection, Investment Requirements and Investment Terms are separate pages in §14. Here they're steps of one wizard with linkable URLs (§12.3: "divided into clear steps"). Requirements and terms share a step, matching the dashboard's readiness row.
  - *Revenue:* §7.2 lists "Revenue" and §7.3 lists "Current/Monthly/Annual revenue". They're entered once, in Financial projection, to avoid two sources. Users and growth are on Problem & solution.
  - *"Preferred expertise"* reuses the investor profile's eight value-added options, so the two sides can be matched later (§7.14).
- **Deferred:**
  - Persistence: drafts, logo and deck are local state until Supabase. Like the investor profile, there is no `api/` wrapper yet, because there's nothing async to wrap. Saves use `useFakeSave`.
  - FR-014 (startups hidden from investors until approved) needs the backend.
  - Verification status on the profile belongs to the §7.8 gap.
  - The dashboard's readiness percentages are still fixture values, not derived from the draft.
- Checks: `npm run build` passes; `npm run lint` passes with the four known Fast Refresh warnings; `npm test` 29/29 (8 new); `npm run test:e2e` 70/70 (6 new wizard tests with axe scans of the error states, plus 10 new route scans).

## 2026-10-28 — Security audit follow-ups
- **Why:** a quick, source-only security audit found no vulnerabilities, since the app is still frontend-only on fixtures. It did flag a few things to fix before the backend.
- **`design/` out of the repo:** the owner wants the Design System site on their machine only. Untracked with `git rm -r --cached`; the local files stay. A new root `.gitignore` ignores `design/`.
- **Env files:** the root `.gitignore` ignores `.env` and `.env.*` at every level, except `.env.example`. Before this, only `web/.env.local` was covered.
- **Self-hosted fonts:** Geist (300/400/500) and Geist Mono (400) now come from `@fontsource/geist` and `@fontsource/geist-mono`, imported in `main.tsx`, so visitor IPs no longer go to Google. The Google Fonts links in `web/index.html` are removed. A new e2e test checks that Geist loads and that no request reaches fonts.googleapis.com or fonts.gstatic.com. The local `design/` site still uses the Google link, which is fine since it isn't shipped.
- **Globe:** the owner confirmed globe data will come from Supabase, so replacing its `innerHTML` sinks is now a "Before the backend" task.
- **Before the backend:** remove the URL-driven auto-login, allowlist photo types, and keep the `service_role` key out of `VITE_` vars. These are now in TASKS under "Before the backend".

## 2026-10-27 — BRD §7.4 Investor profile
- **Why:** the owner added the BRD (`docs/Startup_Investment_Platform_BRD_EN_FINAL.pdf`). A gap review found the investor profile (FR-015–017) missing entirely; the remaining gaps are listed under "BRD gaps" in TASKS.
- **`/investor/profile`:** four sections, each saved on its own (Settings pattern):
  - **About you:** profile photo (image only, up to 2 MB, preview, remove), name (read-only, edited in Settings to keep one source), professional background (required, 600 characters), investment experience, industry expertise.
  - **Investment thesis:** preferred industries, stages, ticket range (largest ≥ smallest), partnership types, markets, plus a live "How founders read it" line in sentence case and checkbox order.
  - **Previous investments:** add and remove rows, with company and year (1990–current) validated.
  - **Value beyond capital:** the BRD's eight contributions plus a note.
- **Behaviour:** validation on submit, errors clear as you type, focus moves to the first invalid control (a checkbox group focuses its first box), group errors use `role="alert"` and are linked through `aria-describedby`.
- **Defaults:** match Layla's thesis on the dashboard, her investment history and her offer to Qafla.
- **Entry points:** the investor dashboard's link (now "Edit thesis", pointing to `#thesis`) and the investor's name in the sidebar footer. The sidebar nav list stays as the README fixes it.
- **Shared code:** moved Settings' `Section`/`SaveRow` to `components/FormSection.tsx` and its fake save to `lib/useFakeSave.ts`, because a second screen now needs them.
- Not persisted yet (backend phase). Stages aren't in the BRD's §7.4 list, but §6.2 says investors define preferred stages, so they're included.
- Checks: `npm run build` passes; `npm run lint` passes with four existing Fast Refresh warnings; `npm test` 21/21; `npm run test:e2e` 54/54 (8 new profile tests + the axe route scan); design `npm run build` passes; `git diff --check` clean.

## 2026-10-27 — Automated tests; notifications list width
- **Notifications list looked cut off:** the list had a hard `max-w-220` (880px) while the header and its divider span the page, so on wide screens the rows stopped short. Removed the cap; a test now checks the list and header are the same width.
- **Unit tests (Vitest 5, shares the Vite config):** `src/lib/format.test.ts` and `validation.test.ts`, 21 tests. Vitest 5 rather than 3 because it supports Vite 8 directly and doesn't pull in its own Vite/esbuild.
- **Browser tests (Playwright + axe):** `e2e/routes.spec.ts` renders every URL (22) and scans each for WCAG 2.1 AA, checks for sideways scroll at 1100/860px, and checks the globe releases its WebGL context (verified by temporarily removing the cleanup: the test failed with 6 live contexts instead of 1). `e2e/flows.spec.ts` covers auth, Browse URL filters and the narrow menu, offer withdrawal reset and keyboard focus, Deal Room tabs and notifications, dashboards, admin categories and notifications. A shared fixture fails any test on a page error or console error.
- Results: `npm test` 21/21; `npm run test:e2e` 45/45; `npm run build` passes; `npm run lint` passes with four existing Fast Refresh warnings; design `npm run build` passes; `git diff --check` clean.

## 2026-10-27 — Review fixes: withdrawal and category interactions
- **Stale withdrawal confirmation:** `withdraw` is page-level state and `go()` only changed the stage, so an open confirmation survived compose → review → sent → counter. `go()` now resets it to idle unless the offer was actually withdrawn.
- **Withdrawal focus:** follows the stage-transition pattern (effect + previous-value ref, no timeouts). Opening the confirmation focuses "Keep offer" (the safe choice) inside a group labelled by the question; "Keep offer" returns focus to "Withdraw offer"; confirming focuses the "Offer withdrawn" status.
- **Category cancel:** Escape and Cancel both close the form, clear the draft and the error, and return focus to "+ Add category". Previously the draft survived and focus fell to the page body.
- **Category validation:** errors render in `role="alert"` (remounted on each failed submit so a repeated identical error is announced again), stay linked through the input's `aria-describedby`, and focus returns to the input. A successful add focuses "+ Add category" and announces "{name} added." in a status region.
- Checks run for this change: repro script (stale confirmation reproduced, then fixed); 25/25 scripted keyboard and accessibility checks; `npm run build` (web) passes; `npm run lint` passes with four existing Fast Refresh warnings, 0 errors; `npm run build` (design) passes; `git diff --check` clean.

## 2026-10-27 — Follow-ups closed
- **Shared variants:** `Select` takes `size="lg|md|sm"` (48/44/36px) and `Segmented` takes `className`, replacing `[&>select]:…` overrides in Browse.
- **Withdraw offer:** the counter stage asks to confirm ("Withdraw OF-2291? …" with Withdraw / Keep offer), then shows "Offer withdrawn" and removes the other responses. Local state only.
- **Add category (admin):** inline form; rejects empty and duplicate names (case-insensitive), Escape cancels. Local state only.
- **Narrow-screen menu:** below 900px the public top bar shows "Menu" / "Close" with the nav, Log in and Create account, as in the prototype (12px radius instead of its 16px; opaque `ink-800` panel, because the prototype's 96% alpha let big white headlines show through). Closes on link click, navigation, Escape (focus returns to the button) or an outside click.
- **`DotStatus` / `Kpi`:** left in `pages/dashboard/parts.tsx`; the "fourth screen" condition isn't met.
- Checks: web and design builds pass, lint passes with four existing Fast Refresh warnings, 15/15 scripted flow checks, axe 0 violations across 25 states (incl. open menu, add-category form, withdraw confirm).

## 2026-10-26 — Pre-commit review
- Fixed the sidebar's "View as" switcher so selecting a workspace also updates the shared mock session. The sidebar identity, Notifications and Settings now follow the selected founder, investor or admin role instead of retaining the previous login role.
- Fresh verification: web build and lint pass; the separate Design System production build passes.

## 2026-10-26 — Notifications, Settings, Design System site, bundled globe data
Owner decisions: build simple Notifications/Settings pages, put the Design System site in `design/`, bundle the globe data, and leave Supabase for later.
- **`/notifications`:** list for the session role (founder and investor copy from existing fixtures; admin items generated from the review queue). All / Unread filter, mark all read, each row links to its deal room, offer or startup.
- **`/settings`:** profile, password (live rules) and notification-preference switches, with the same validation and "Saving…" pattern as Auth. Nothing is persisted yet; emails are placeholders. The sidebar links and the investor's "Edit preferences" now point to these routes.
- **`design/`:** separate Vite app on port 5174. It imports components from `../web/src` through an `@web` alias and dedupes React so there's one copy at runtime. Tailwind scans `web/src` and reuses web's `@theme`. Token swatches are parsed from web's `index.css`, so new tokens appear automatically. Not shipped with the product.
- **Globe:** land outlines come from npm (`world-atlas`, `topojson-client`) instead of jsDelivr. Verified with all third-party requests blocked: globe renders, no requests leave the site.
- Checks: web and design builds pass, lint passes with four existing Fast Refresh warnings, axe-core finds 0 violations across 22 page states.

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
