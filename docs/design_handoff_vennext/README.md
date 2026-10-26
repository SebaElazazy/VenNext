# Handoff: VenNext platform (10 screens)

## Overview
VenNext is a reviewed private-investment marketplace for the Gulf and North Africa. Founders publish structured startup profiles; investors discover, evaluate, make offers and negotiate in a shared Deal Room; an admin team verifies profiles before they become visible.

This package covers the public site, authentication, discovery, the offer flow, the Deal Room, three role dashboards (founder, investor, admin) and a design-system reference sheet.

Target codebase: `mohamedaashraf1/VenNext` → `web/` (Angular scaffold, currently empty). Build in Angular with standalone components and the Angular Router.

## About the design files
The `.dc.html` files in this folder are **design references built in HTML**. They are prototypes that show the intended look, copy and behaviour. They are **not production code to copy**.

Recreate them as Angular components using normal Angular patterns: standalone components, signals or RxJS for state, reactive forms, and `routerLink`.

To view a file, serve this folder over HTTP and open it in a browser:
- Use any static server, e.g. `npx serve .` from inside this folder.
- `support.js` is the prototype runtime and must sit next to the files.
- Each file's `<script data-dc-script>` block holds a `class Component` whose `renderVals()` contains the **mock data and UI logic**. Read it for exact copy, data shapes and validation rules.

## Fidelity
**High-fidelity.** Colours, type, spacing, radii, copy and interaction states are final. Recreate them pixel-for-pixel. Desktop (1280–1600px wide) is the primary target. Mobile is explicitly out of scope for now, though the layouts already collapse sensibly below 900px.

---

## Global design rules (binding)
These rules were agreed with the product owner. Apply them everywhere.

1. **Corners:** 10px radius on all buttons, inputs, selects, tags and cards.
   - Larger dashboard panels may use 12px. Small file-type badges use 6px. Checkboxes use 4px.
   - Avatars, radio dots and status dots are circles.
   - **No pill shapes (999px).**
2. **Labels:** sentence case everywhere ("Monthly revenue", not "MONTHLY REVENUE").
   - Keep proper nouns, months and money suffixes in their normal case: Riyadh, Qafla, 4 Oct, $1.2M, $500K.
3. **Geist Mono** is used only for IDs, codes and timestamps, e.g. `DR-0419`, `OF-2291`, `VN-1034`, `09:42 GST`, file types, verification codes.
4. **Lunetra blue (`#7CB4EF`)** is used only for status, selection and keyboard focus.
   - Amounts and key numbers are white.
   - Never use blue as decoration.
5. **App pages** (everything except Home) have no glows, no frosted glass and no gradients. Use flat dark surfaces separated by hairlines.
6. **Home** is allowed to be more expressive:
   - A toned-down glass effect and one soft blue radial glow behind the globe.
   - The 3D globe in its calm motion mode.
7. **Startup Details always uses the plain hero.** Never show the 3D globe on the startup profile.
8. **Data visual:** the lime signal colour `#D6DF73` is allowed only for chart lines.

---

## Design tokens

### Colour
| Token | Value | Use |
|---|---|---|
| ink-950 | `#030509` | deepest ground |
| ink-900 | `#05080F` | page background, text on white buttons |
| ink-850 | `#070C16` | sidebars, side panels, term sheet |
| ink-800 | `#0A1220` | inputs, raised surfaces, select menus |
| blue-700 | `#16263F` | avatar fill |
| blue-400 | `#4A93E0` | notification badge fill, switch track on |
| blue-300 | `#7CB4EF` | status dots, selected borders, focus ring, progress |
| blue-100 | `#D8E9FB` | primary button hover |
| link-hover | `#ACD0F6` | `a:hover` |
| danger | `#F07A7A` | errors, destructive actions ("Withdraw offer") |
| signal | `#D6DF73` | chart lines only |
| selection tint | `rgba(74,147,224,.10)` / `.18` / `.22` | background of a selected radio card, slot or badge |

**Text** is white at set opacities. Never use opacity below `.58` for meaningful text.

| Opacity | Use |
|---|---|
| `#FFFFFF` | primary text |
| `.80` | secondary text, emphasised meta |
| `.72` | inactive navigation |
| `.64` | body copy on dark |
| `.58` | labels, meta, captions (the minimum for meaningful text) |
| `.50` | disabled states and decorative numbers only |

**Borders** are white at set opacities.

| Opacity | Use |
|---|---|
| `.08` | row dividers |
| `.10`–`.12` | panels |
| `.14` | inputs |
| `.16`–`.20` | secondary buttons |
| `.32` | unchecked checkbox or radio |
| `.55` | input focus |

### Typography
Fonts: **Geist** (300/400/500) and **Geist Mono** (400), loaded from Google Fonts (`_ds/.../tokens/fonts.css`). Fallback: `'Helvetica Neue', sans-serif`. Turn on font smoothing with `-webkit-font-smoothing: antialiased`.

| Role | Size / weight / line-height / tracking |
|---|---|
| Home hero | `clamp(64px, 9.6vw, 168px)` / 300 / .92 / −.045em; second line indented 1.1em |
| Home section display | `clamp(36px, 3.8vw, 56px)` / 300 / 1.04 / −.035em |
| Page H1 (Log in, Browse, Startup name) | 40px (Browse `clamp(40px,5vw,72px)`, Startup `clamp(56px,6vw,96px)`) / 300 / 1.05 / −.035em |
| Form screen title (Offer flow) | 22px / 400 / 1.2 / −.015em |
| Section H2 | 26px / 300 / 1.2 / −.02em (22px in the compact density tweak) |
| Large figure | 28–52px / 300 / 1 / −.03em, `font-variant-numeric: tabular-nums` |
| Body | 15–16px / 400 / 1.5–1.55 |
| Field label | 14px / 400–500 |
| Meta / helper | 13px / 400 |
| Mono ID / time | 12px Geist Mono, no letter-spacing |
| Minimum | 11px |

Emphasis comes from **brightness**, e.g. white words next to words at `.44`–`.58` opacity in one headline. Never use colour or italics for emphasis.

### Spacing
The scale is based on 4px: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 96, 120, 140, 160.
- **Page gutter:** `4vw` on app pages, `5vw` on Home.
- **App sections:** 72px vertical padding (40px in compact density).
- **Form fields:** 20px between fields; 8px from label to input.

### Controls
- **Input / select:**
  - Height 48px, horizontal padding 14px, background `#0A1220`, 1px border `rgba(255,255,255,.14)`, radius 10px, 16px text.
  - Focus: border `rgba(255,255,255,.55)`.
  - Error: border `#F07A7A` with a 13px message below in `#F07A7A`.
  - Selects use a custom chevron (7px rotated border square) and `appearance: none`.
- **Primary button:** 48px tall (44px in dense spots), background `#FFFFFF`, text `#05080F`, 15px / 500, radius 10px. Hover background `#D8E9FB`. Loading: background `rgba(255,255,255,.7)`, label changes to "…ing…", `cursor: progress`, disabled.
- **Secondary button:** same size, transparent background, 1px border `rgba(255,255,255,.2)`, white text. Hover background `rgba(255,255,255,.06)`.
- **Text link button:** underlined with `text-underline-offset: 3px`.
- **Checkbox:** 16px box, radius 4px, border `.32`. When checked: white fill with a dark check (SVG path `M20 6 9 17l-5-5`).
- **Radio:** 16px circle with an 8px inner dot. Selected cards use border `#7CB4EF` and background `rgba(74,147,224,.10)`.
- **Icon button:** 40px circle, border `.16`. Notification badge: 18px tall, radius 999 (the only round badge), background `#4A93E0`, 11px / 500 text, plus a 2px `#05080F` ring.
- **Focus (everything):** `outline: 2px solid #7CB4EF; outline-offset: 3px` on `:focus-visible`.

### Motion
- **UI transitions:** 200–240ms, `cubic-bezier(.22,1,.36,1)`, on background, border-color, color and small `translateY(-2px)` lifts.
- **Progress fills:** 400ms.
- **Reduced motion:** honour `prefers-reduced-motion: reduce` by switching off transitions and the globe's idle motion.

### Breakpoints
Desktop is the focus; these are the existing collapse rules.
- **< 1200px:** side panels stack below the main column. Startup Details hides its "On this page" menu. Investment Offer puts labels above their fields.
- **< 900px:** the dashboard sidebar becomes a horizontal, scrollable row at the top. Multi-column grids collapse to one or two columns. Wide table rows collapse to the name plus key figures.

---

## Routes (suggested Angular mapping)
| Route | File | Role |
|---|---|---|
| `/` | Home.dc.html | public |
| `/login`, `/signup`, `/forgot-password`, `/verify` | Log In.dc.html (prototype switches by URL hash `#login` `#signup` `#signup-founder` `#signup-investor` `#forgot` `#verify`) | public |
| `/startups` | Browse Startups.dc.html | investor |
| `/startups/:id` | Startup Details.dc.html | investor |
| `/startups/:id/offer` | Investment Offer.dc.html | investor |
| `/deals/:id` | Deal Room.dc.html | founder and investor |
| `/founder` | Founder Dashboard.dc.html | founder |
| `/investor` | Investor Dashboard.dc.html | investor |
| `/admin` | Admin Console.dc.html | admin |
| — | Design System.dc.html | reference only |

---

## Shared layout pieces

### Public top bar (Home, Browse, Startup Details)
- **Logo:** the "VenNext" wordmark on the left (Geist 16–17px).
- **Navigation:** Home · How it works · Browse startups · Verification, at 14px. The current page is white with a 1px white underline (`padding-bottom: 4px`); the others are at `.64`.
- **Right side:**
  - Logged out: "Log in" text link plus a white "Get started" button.
  - Logged in: the user's name plus a 32px avatar with initials.
- **Sticky behaviour:**
  - Home: the bar starts transparent. After 40px of scroll it gets background `rgba(14,20,32,.6)`, a hairline border and `blur(18px)`.
  - App pages: background `rgba(5,8,15,.86)` with `blur(12px)` and a bottom hairline.

### Dashboard sidebar (Founder, Investor, Admin, Deal Room)
- **Size and surface:** 212px wide, sticky, full height, background `#070C16`, right border `.08`.
- **Wordmark:** "VenNext" at the top.
- **Role switcher:** a "View as" segmented control with Founder / Investor / Admin. Container: radius 10px, 3px padding. Each segment: 30px tall, radius 7px. Active segment: white with dark text.
- **Navigation:** exactly these links, each 36px tall with radius 10px and a 10px side margin:
  - Dashboard
  - My offers
  - Deal rooms (badge 2)
  - Messages (badge 3)
  - Meetings
  - Notifications
  - Settings

  Active link: background `rgba(255,255,255,.08)`, white text. Inactive: `.72`; hover background `.06`. Count badges: 20px tall, radius 10px, background `rgba(74,147,224,.22)`.
- **Below the navigation:** a secondary "Find startups" button.
- **Footer:**
  - 32px avatar, name and organisation.
  - A 32px log-out icon button (Lucide `log-out`) that goes to `/login`.

---

## Screens

### 1. Home
Purpose: explain the marketplace and route founders and investors into sign-up.
- **Background:** a fixed 3D globe behind the content, rendered by `universe.js`.
  - Variant `globe`; `calm="true"` by default.
  - A radial glow `rgba(74,147,224,.22)` at 62% / 45%.
- **Hero** (100vh):
  - An eyebrow line.
  - Two-line hero: "Where founders" at `.44`, then "meet capital." indented 1.1em.
  - A hairline row containing: the lead paragraph (max 480px, 18px), the globe legend (startup / investor / capital in motion), and buttons "Explore startups" (primary) and "For founders" (secondary → `/signup` with the founder role).
- **"How it works"** (500vh scroll story): five 100vh steps — Discover, Evaluate, Connect, Offer, Deal.
  - Each step has a number, a heading and one supporting element.
  - Step 2 is a hairline facts list. Step 4 is a glass offer card. Step 5 is a Deal Room card that links to the Deal Room.
  - While the user is inside this section, a bottom-centre step bar appears: a 4px-padded container holding five 36px buttons, with the active one white. Clicking a step smooth-scrolls to it.
  - The globe camera follows the scroll position (handled by `universe.js` via `track="#narrative"`).
- **Open opportunities:** six startup rows (name, one-liner, sector · stage · city, ask, chevron). Rows highlight on hover; each links to Startup Details.
- **Roles:** two 16px-radius panels.
  - Founder panel: blue statement gradient `radial-gradient(90% 80% at 70% 0%,#4a8fd6,#24589a 35%,#0f2a4d 70%,#081526)`.
  - Investor panel: dark with a bottom glow.
  - Each has a 4-step list and a sign-up button that pre-selects the role.
- **Verification:** heading plus three columns (Identity, Business, Documents) under hairlines, and a disclaimer.
- **Metrics:** four figures with top hairlines.
- **Final CTA and footer:** on the statement gradient.
- **Tweaks** (prototype only): `heroScene` (globe | atlas), `motion` (calm | full).

### 2. Log in / Create account
Purpose: authentication and role selection.
- **Layout:**
  - Header: wordmark on the left, "‹ Back to site" on the right, 64px tall.
  - Main column: max 400px for login, or 440px plus a 340px side panel for sign-up and verify. Starts 72px from the top.
- **Log in:**
  - Fields: Email, then Password with a Show/Hide toggle inside the field.
  - "Forgot password?" link on the password label row.
  - "Keep me logged in" checkbox, on by default.
  - Primary "Log in" button.
  - Footer: "New to VenNext? Create an account".
- **Forgot password:** Email field, then "Send reset link". This leads to "Check your email" (the link expires in 30 minutes, plus a "try another email" link).
- **Create account:**
  - "I'm joining as" radio cards: Founder ("Raise from verified investors") or Investor ("Find and back startups").
  - Full name and Company name (founder) or Fund or firm (investor), as two equal columns (`repeat(2, minmax(0,1fr))`).
  - Work email.
  - Country select: Saudi Arabia, United Arab Emirates, Egypt, Jordan, Qatar, Bahrain, Oman, Kuwait, Morocco.
  - Password, with three live rules: 8+ characters, A number, A letter.
  - Terms checkbox.
  - Primary "Create account" button.
- **Verify email:**
  - "Step 2 of 3".
  - A 6-digit code input (Geist Mono 24px, `.4em` tracking, numeric only).
  - Primary "Verify and continue".
  - "Resend code", disabled for a 30-second countdown.
  - "Change email" link.
- **Side panel "What happens next":** three numbered steps that depend on the role.
  - Founder: Verify email → Build your startup profile → Review by VenNext (2–3 business days; the profile stays hidden until it passes).
  - Investor: Verify email → Set your thesis → Identity check (required before sending offers).
- **Validation:** runs on submit; errors clear as the user types.
  - Email must match `^[^\s@]+@[^\s@]+\.[^\s@]+$`.
  - Required fields cannot be empty.
  - The password must meet all three rules.
  - Terms must be checked.
  - A failed login shows a form-level alert (red border, red tinted background) reading "That email and password don't match…".
- **After success:** go to the founder or investor dashboard depending on the role.

### 3. Browse startups
Purpose: find startups that match a thesis.
- **Header:** H1 "Browse startups" plus a one-line description.
- **Search:** a 56px search field with a search icon.
- **Filters:**
  - Shown by default: Industry, Stage, Amount sought (selects).
  - "More filters · N" opens Partnership type, Location and a "Verified only" switch (40×24 track).
- **Results bar:** count ("N startups"), removable filter chips (each with ×), "Clear all", Sort (Newest / Highest amount / Lowest amount / Name A–Z) and a List / Cards view toggle.
- **List view:** a five-column grid: Startup (name, status dot and label, one-liner) · Sector (industry · stage) · Location · Seeking (amount plus type) · Save (40px circular star button). Rows tint on hover; clicking the name opens the profile.
- **Cards view:** `repeat(auto-fill, minmax(320px, 1fr))`. Each card shows the code (mono), industry and stage, name, line, ask and status.
- **Empty state:** "No startups match these filters." with a suggestion.

### 4. Startup details (Qafla)
Purpose: evaluate one startup before making contact. **Always the plain hero; no globe.**
- **Header area:**
  - Breadcrumb: Browse / Logistics / Qafla.
  - 56px logo tile.
  - H1 "Qafla", tagline 22px / 300.
  - "Verified startup" tag (check icon) and "Raising now" status.
  - Facts row: Industry, Stage, Location, Founded, Team — wraps with `auto-fit, minmax(110px, 1fr)`.
- **Body:** three columns — a sticky 200px "On this page" menu, the main content, and a sticky 380px action panel.
- **Menu:** seven anchors — Overview, Business model, Financials, Team, Terms, Documents, Verification. The section in view (top < 35% of the viewport) is highlighted with a white left border and white text.
- **Sections:** each H2 has a small mono number.
  - Financials: a monthly revenue bar chart with an Actual / Projected legend and month labels like "Apr 26".
  - Team: 4:5 photo placeholders.
  - Documents: rows with a mono file-type badge and access text (Download / After first contact / In Deal Room only).
- **Action panel:**
  - Amount sought.
  - Committed-in-negotiation progress bar (white fill).
  - "Make an offer" (primary, 48px) and "Message Omar" (secondary).
  - Save button.
- **Tweaks:** `density` (comfortable | compact), `headings` (numbered | plain). `hero` defaults to plain and must stay plain.

### 5. Investment offer
Purpose: compose, review and send a non-binding offer; respond to a counter.
- **Header:** "VenNext | New offer — Step 1 of 3 · Terms", with a 2px progress line underneath (33 / 66 / 100%) and "Cancel".
- **Compose layout:** form plus a 340px sticky "Term sheet" panel.
  - Each form row: a 180px label column next to the controls, top hairline, 28px vertical padding. Below 1200px, labels sit above their fields.
- **Form rows:**
  - **Amount:** `$`-prefixed numeric input with comma formatting, max 320px. Helper text: "Qafla accepts tickets from $250K to $1.5M." If out of range, the border and text turn red with "You can still send it."
  - **Structure:** a radio list of Equity, Revenue share, Buyout, Temporary partnership, each with a one-line hint.
  - **Terms:**
    - Equity % (or Share of revenue / Profit share, depending on structure).
    - Lock-up (or Duration), in months.
    - Offer valid until (date).
    - A computed note, e.g. "Implies $10M post-money…".
  - **Conditions:** four checkboxes.
  - **What you bring:** seven checkboxes in a two-column grid.
  - **Note to Omar:** textarea.
  - Footer: "Cancel" and "Continue to review".
- **Term sheet panel:** From/To, then (separated by a dashed line) Amount, Structure, Share, Post- and pre-money (or Implied value), Valid until, Conditions. Legal note at the bottom.
- **Review:** "Review your offer", a summary list and your message, then "Send offer to Qafla" and "Edit terms".
- **Sent:** "Offer sent to Qafla", offer ID `OF-2291`, amount and status, then "Track in My offers" and "Preview Qafla's response".
- **Counter:**
  - Comparison table (Term / Your offer / Their counter); changed values strike through the old value.
  - The founder's note as a blockquote.
  - Response panel: Accept counter-offer, Send a new counter, Discuss in Deal Room, Withdraw offer (red).

### 6. Deal Room
Purpose: shared negotiation workspace.
- **Header:** breadcrumb "Deal rooms / DR-0419", plus a 40px notification bell with a "4" badge that opens a dropdown.
- **Pipeline:** four segments — Contact · 12 Sep, Offer · 3 Oct, Negotiation · terms v3 (current, blue), Agreement.
- **Tabs:** Timeline · Messages · Shared files · Meetings.
- **Meetings tab:** two columns, `repeat(auto-fit, minmax(min(100%,320px),1fr))`.
  - **Next meeting card:** "Confirmed" status, "Tuesday, 7 October", times in Riyadh and Dubai, agenda, and the buttons "Join video call" and "Add to calendar".
  - **Past meetings:** a list.
  - **Suggest new times:** one row per day (Mon 6 Oct, Tue 7 Oct, Wed 8 Oct), each with three 40px time toggles (selected: border `#7CB4EF` with a blue tint).
  - **Send button:** reads "Send N times" and is disabled until at least one time is selected. The live note explains time zones.
- **Right rail:** current terms, key dates, participants.

### 7. Founder dashboard
Purpose: track profile readiness, incoming offers and accepted deals. Stats row, offers list (compare and counter), investment-readiness checklist, notifications.

### 8. Investor dashboard
Purpose: track the thesis, matches and sent offers.
- **Metrics row.**
- **"Matching your thesis":** cards in `repeat(auto-fill, minmax(min(100%,280px),1fr))`, 16px gap. Each card: 24px padding, radius 10–12px, background `rgba(255,255,255,.04)`, border `.10`; hover lifts 2px with border `.20`.
  - Card content: name and ask, then meta, the line, and "Matches industry, ticket size and stage" above a top hairline.
- **Sent offers table:** mono IDs plus status.
- **Favourites and investment history.**

### 9. Admin console
Purpose: verify startups before publication.
- **Stats row:** 6 columns; 3 columns between 900 and 1200px.
- **Review queue:** list plus a 400px detail panel, stacked below 1200px. Relative times read like "3d ago".
- **Decisions:** approve, or request changes with a reason.

### 10. Design system (reference)
Specimen page: colour swatches, type scale, buttons, badges, tags, tabs, form controls, surfaces and the globe legend.

> Lunetra's own Input, Select, Checkbox, Switch and Tabs components are still pill-shaped here. In production, build these controls to the 10px rules above.

---

## Interactions and states (summary)
- **Hover:** a slight background tint (`rgba(255,255,255,.04–.08)`) or a border brightening. Clickable cards lift 2px. Primary buttons go to `#D8E9FB`.
- **Focus:** a visible 2px `#7CB4EF` outline on every interactive element.
- **Selected:** blue border plus blue tint (radio cards, time slots, view toggles). White fill for segmented controls and checkboxes.
- **Loading:** the button is disabled and its label changes to "Logging in…", "Creating account…", "Sending…" or "Verifying…" (about 700ms in the prototype).
- **Errors:** a red border plus a red helper line under the field. A form-level alert uses `role="alert"`. Never use colour alone; the text always explains the problem.
- **Status:** always a dot or icon together with a text label ("Verified", "In review", "Changes requested", "Waiting for Qafla").
- **Live regions:** result counts and time-slot notes use `aria-live="polite"`.

## State management (per screen)
- **Auth:**
  - `mode` (login | forgot | forgotSent | signup | verify)
  - `role` (founder | investor)
  - form fields
  - `errors` map
  - `loading`
  - `resendIn` (countdown in seconds)
- **Browse:** `q`, `ind`, `stage`, `amt`, `type`, `loc`, `verOnly`, `adv` (more filters open), `sort`, `layout` (ledger | index), `fav` map. Derived: filtered rows, chips, total.
- **Startup details:** `sec` (active section from scroll), `saved`.
- **Offer:** `stage` (compose | review | sent | counter), `amount`, `type`, `pct`, `dur`, `exp`, `cond[]`, `vals{}`, `msg`. Derived: post-money, implied value, in-range check.
- **Deal Room:** `tab`, `notif` (open), `slots{}` (selected), `proposed`.
- **Dashboards:** read-only lists in the prototype; wire them to APIs.

Mock data lives in each file's `renderVals()`. Use it as fixture JSON while the APIs are being built.

## Assets
- **Fonts:** Geist and Geist Mono (Google Fonts; see `_ds/.../tokens/fonts.css`).
- **Icons:** Lucide geometry, 1.5px stroke, round caps. Used: search, bell, check, chevron, log-out. Use `lucide-angular` or inline SVG.
- **3D globe:** `universe.js` is a self-contained custom element `<vn-universe>` using three.js 0.160 from a CDN.
  - Attributes: `variant` (globe | atlas), `track` (CSS selector for the scroll section), `calm` ("true" | "false"), `mode` ("focus" for a static framed view).
  - Recommendation: wrap it in an Angular component that lazy-loads three.js, and pause rendering when it's off-screen.
- **Not yet supplied:** startup logos, team portraits and the VenNext logo SVG. The prototype uses initials tiles and striped placeholders. Currency is USD only.

## Files
Screenshots of each screen (1440px wide, first viewport) are in `screenshots/`: 01-home, 02-login, 03-signup, 04-browse, 05-startup-details, 06-offer, 07-deal-room, 08-founder-dashboard, 09-investor-dashboard, 10-admin.

| File | Contents |
|---|---|
| `Home.dc.html` | landing page plus scroll story |
| `Log In.dc.html` | log in, forgot password, sign up, verify |
| `Browse Startups.dc.html` | search, filters, list and cards |
| `Startup Details.dc.html` | startup profile |
| `Investment Offer.dc.html` | compose → review → sent → counter |
| `Deal Room.dc.html` | negotiation workspace |
| `Founder Dashboard.dc.html`, `Investor Dashboard.dc.html`, `Admin Console.dc.html` | role dashboards |
| `Design System.dc.html` | token and component specimen |
| `VenNext Prototype.dc.html` | tabbed shell loading all pages in an iframe |
| `VenNext Wireframes v2.dc.html` | low-fi site map with purpose, elements and links per screen |
| `universe.js` | 3D globe custom element |
| `support.js` | prototype runtime (needed only to view the files) |
| `_ds/lunetra-design-system-…/tokens/*.css`, `styles.css`, `_ds_bundle.js` | Lunetra tokens and components used by the prototypes |
