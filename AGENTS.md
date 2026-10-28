# AGENTS.md

Instructions for AI coding agents (and humans) working in this repo. Read this first, then [ARCHITECTURE.md](docs/ARCHITECTURE.md) and [TASKS.md](docs/TASKS.md).

## What this is
VenNext is a reviewed private-investment marketplace for the Gulf and North Africa. Founders publish startup profiles, investors discover them, send offers and negotiate in a Deal Room, and admins verify profiles before they go public.

Right now the project is **frontend only**: 10 hi-fi screens built from a design handoff, with no mock data: every record comes from async `api/` functions, which return empty results until Supabase is wired in. The backend will be **Supabase**, added later (see [ARCHITECTURE.md](docs/ARCHITECTURE.md)).

## Repo layout
```
README.md            ← project intro + quick start
AGENTS.md            ← you are here (canonical agent guide)
CLAUDE.md            ← imports this file
docs/
  ARCHITECTURE.md    ← stack, folder structure, routing, state, data
  TASKS.md           ← ordered build checklist; update it as you work
  WORKLOG.md         ← dated log of finished work and decisions; add an entry when you finish something
docs/design_handoff_vennext/
  README.md          ← THE design spec: tokens, rules, every screen. Source of truth.
  *.dc.html          ← hi-fi prototypes (reference, not code to copy)
  screenshots/       ← 1440px captures of each screen
  universe.js        ← 3D globe custom element (Home only)
web/                 ← the React app
design/              ← dev-only Design System site; local only, git-ignored (not in the repo)
```

## Stack
React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (via `@tailwindcss/vite`, no `tailwind.config`). Linting with oxlint.

> **Note:** the handoff README says "Build in Angular". The project owner chose **React** instead. Translate the Angular advice: standalone components → function components, Angular Router → React Router, signals/RxJS → `useState`/`useReducer`, reactive forms → controlled inputs, `lucide-angular` → `lucide-react`.

## Commands (run from `web/` unless noted)
| Task | Command |
|---|---|
| Install | `npm install` |
| Dev server | `npm run dev` |
| Type-check + build | `npm run build` |
| Lint | `npm run lint` |
| Unit tests (Vitest, `src/**/*.test.ts`) | `npm test` |
| Browser tests (Playwright + axe, `e2e/`) | `npm run test:e2e` (first time: `npx playwright install chromium`; starts its own dev server on 5180, 4 workers; `PW_REUSE_SERVER=1` reuses one you started there) |
| Design System site (local only; from the repo root) | `cd design && npm install && npm run dev` → http://localhost:5174 |
| View prototypes | `npx serve docs/design_handoff_vennext` (from the repo root), then open a `.dc.html` |

Before you call a task done, run `npm run build`, `npm run lint`, `npm test` and `npm run test:e2e`. All must pass (lint has four known Fast Refresh warnings). When you fix a bug or add an interaction, add a test for it in `e2e/` or next to the logic in `src/`.

## How to build a screen
1. Read that screen's section in [docs/design_handoff_vennext/README.md](docs/design_handoff_vennext/README.md).
2. Open its screenshot and its `.dc.html` file. The `<script data-dc-script>` block's `renderVals()` holds the **exact copy, mock data and logic**. Copy text from there word for word; don't paraphrase.
3. Put the record types and fixed reference lists (options, labels) in `web/src/data/`, and load records through an async function in `web/src/api/` with `useApi` (`lib/useApi.ts`). Don't add mock records to the app; tests bring their own data (`e2e/mockApi.ts`).
4. Build it from the shared components in `web/src/components/`. Add a new shared component only when a second screen needs it.
5. Compare against the screenshot at 1440px. The fidelity bar is pixel-for-pixel.
6. Tick the item in [TASKS.md](docs/TASKS.md) and add a line to [WORKLOG.md](docs/WORKLOG.md).

## Binding design rules (short version; the full spec is the handoff README)
- **Radius:** 10px on buttons, inputs, selects, tags and cards. 12px on large dashboard panels, 6px on file badges, 4px on checkboxes. **Never pill shapes** (`rounded-full` only for real circles: avatars, dots, radio buttons, icon buttons, and the notification badge).
- **Sentence case** labels everywhere. No ALL-CAPS labels, even where the prototype's mock data has them (`VERIFIED` → "Verified").
- **Geist Mono** only for IDs, codes, timestamps and file types (`DR-0419`, `09:42 GST`).
- **Blue `#7CB4EF`** only for status, selection and focus. Never decorative. Amounts are white.
- **Lime `#D6DF73`** only for chart lines.
- **App pages: flat.** No glows, glass or gradients. Only **Home** gets glass, one radial glow and the globe.
- **Startup Details never shows the globe.**
- Meaningful text never goes below `.58` white opacity.
- Every interactive element gets `outline: 2px solid #7CB4EF; outline-offset: 3px` on `:focus-visible`.
- Status is always shown as a dot or icon **plus** a text label. Never rely on colour alone.
- Honour `prefers-reduced-motion`.
- Fully responsive from 360px up. Desktop (1280–1600px) stays pixel-for-pixel with the screenshots; below that, collapse at 1200px, 900px and 640px (`max-[1200px]:`, `max-[900px]:`, `max-[640px]:`). No horizontal page scroll at any width, touch targets at least 40px on phones, and wide tables become stacked rows (or scroll inside their own container) below 640px.

## Code conventions
- Function components and hooks only. Name the file after its component in PascalCase (`StartupRow.tsx`).
- Style with Tailwind utility classes that use the design tokens defined in `web/src/index.css` (`bg-ink-900`, `text-white/64`). Don't hard-code a hex value that already has a token.
- Keep state local to the screen (`useState`/`useReducer`). Lift it only when two screens share it. Don't add a state library.
- Add no dependency without a reason. Already approved: `react-router`, `lucide-react`, `@fontsource/geist` + `@fontsource/geist-mono` (self-hosted fonts), `@supabase/supabase-js` (backend phase). `three`, `world-atlas` and `topojson-client` are approved for the globe only. Dev only: `vitest`, `@playwright/test`, `@axe-core/playwright`.
- Format money with the shared helper in `web/src/lib/format.ts` (`$1.2M`, `$500K`). USD only.
- Keep it accessible: use semantic HTML, put a label on every input, `role="alert"` on form-level errors, and `aria-live="polite"` on result counts.
- Don't edit anything in `docs/design_handoff_vennext/`. It's the reference.

## Git
- Branch off `main`. Write small commits with conventional prefixes (`feat:`, `fix:`, `docs:`, `chore:`).
- Don't commit `web/dist` or `node_modules`.
