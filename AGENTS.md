# AGENTS.md

Instructions for AI coding agents (and humans) working in this repo. Read this first, then [ARCHITECTURE.md](ARCHITECTURE.md) and [TASKS.md](TASKS.md).

## What this is
VenNext is a reviewed private-investment marketplace for the Gulf and North Africa. Founders publish startup profiles, investors discover them, send offers and negotiate in a Deal Room, and admins verify profiles before they go public.

Right now the project is **frontend only**: 10 hi-fi screens built from a design handoff, running on fixture data. There is no backend yet.

## Repo layout
```
AGENTS.md            ← you are here (canonical agent guide)
CLAUDE.md            ← imports this file
ARCHITECTURE.md      ← stack, folder structure, routing, state, data
TASKS.md             ← ordered build checklist; update it as you work
docs/design_handoff_vennext/
  README.md          ← THE design spec: tokens, rules, every screen. Source of truth.
  *.dc.html          ← hi-fi prototypes (reference, not code to copy)
  screenshots/       ← 1440px captures of each screen
  universe.js        ← 3D globe custom element (Home only)
web/                 ← the React app
```

## Stack
React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (via `@tailwindcss/vite`, no `tailwind.config`). Linting with oxlint.

> **Note:** the handoff README says "Build in Angular". The project owner chose **React** instead. Translate the Angular advice: standalone components → function components, Angular Router → React Router, signals/RxJS → `useState`/`useReducer`, reactive forms → controlled inputs, `lucide-angular` → `lucide-react`.

## Commands (run from `web/`)
| Task | Command |
|---|---|
| Install | `npm install` |
| Dev server | `npm run dev` |
| Type-check + build | `npm run build` |
| Lint | `npm run lint` |
| View prototypes | `npx serve docs/design_handoff_vennext` (from the repo root), then open a `.dc.html` |

Before you call a task done, run `npm run build` and `npm run lint`. Both must pass.

## How to build a screen
1. Read that screen's section in [docs/design_handoff_vennext/README.md](docs/design_handoff_vennext/README.md).
2. Open its screenshot and its `.dc.html` file. The `<script data-dc-script>` block's `renderVals()` holds the **exact copy, mock data and logic**. Copy text from there word for word; don't paraphrase.
3. Move the mock data into `web/src/data/` as typed fixtures.
4. Build it from the shared components in `web/src/components/`. Add a new shared component only when a second screen needs it.
5. Compare against the screenshot at 1440px. The fidelity bar is pixel-for-pixel.
6. Tick the item in [TASKS.md](TASKS.md).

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
- Desktop (1280–1600px) is the target. Mobile is out of scope, but keep the existing collapse points at 1200px and 900px.

## Code conventions
- Function components and hooks only. Name the file after its component in PascalCase (`StartupRow.tsx`).
- Style with Tailwind utility classes that use the design tokens defined in `web/src/index.css` (`bg-ink-900`, `text-white/64`). Don't hard-code a hex value that already has a token.
- Keep state local to the screen (`useState`/`useReducer`). Lift it only when two screens share it. Don't add a state library.
- Add no dependency without a reason. Already approved: `react-router`, `lucide-react`. `three` is approved for the globe only.
- Format money with the shared helper in `web/src/lib/format.ts` (`$1.2M`, `$500K`). USD only.
- Keep it accessible: use semantic HTML, put a label on every input, `role="alert"` on form-level errors, and `aria-live="polite"` on result counts.
- Don't edit anything in `docs/design_handoff_vennext/`. It's the reference.

## Git
- Branch off `main`. Write small commits with conventional prefixes (`feat:`, `fix:`, `docs:`, `chore:`).
- Don't commit `web/dist` or `node_modules`.
