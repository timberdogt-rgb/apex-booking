# CLAUDE.md

Guidance for AI assistants (and humans) working in this repository.

## What this is

**Apex Fitness — Class Booking** is a single-page React demo app for booking
gym/fitness classes. It is a self-contained front-end prototype: there is **no
backend, no database, and no persistence**. All data lives in React state and
**resets on every page reload**. The UI is entirely in **Thai** (`lang="th"`).

It is built to be deployed as a static site (Vercel) and embedded into a Wix
page via an `<iframe>`. See `คู่มือ-deploy.md` for the non-developer deploy
walkthrough (in Thai).

## Tech stack

- **React 18** (function components + hooks only — `useState`, `useMemo`, `useCallback`)
- **Vite 5** as the dev server / bundler (`@vitejs/plugin-react`)
- **No CSS framework, no CSS files** — all styling is inline `style={{}}` objects
- **No TypeScript** — plain `.jsx`
- **No router, no state library, no UI library, no icon library** (icons are emoji)
- **No test framework, no linter, no formatter** configured

## Commands

```bash
npm install        # install deps
npm run dev        # start Vite dev server (local development)
npm run build      # production build -> dist/
npm run preview    # preview the production build locally
```

There are **no `test`, `lint`, or `format` scripts**. Do not invent commands or
claim tests pass — verify changes by running `npm run dev` / `npm run build` and
checking the UI/build output.

## Project structure

```
apex-booking/
├── index.html          # Vite entry HTML; loads Prompt font, sets dark <body> bg, mounts #root
├── src/
│   ├── main.jsx        # ReactDOM.createRoot -> <App/> inside <React.StrictMode>
│   └── App.jsx         # THE ENTIRE APP — ~1050 lines, all components + data + logic
├── package.json
├── vite.config.js      # minimal: just the React plugin
├── README.md           # one line
└── คู่มือ-deploy.md     # Thai deploy guide (GitHub -> Vercel -> Wix iframe)
```

**Effectively all application code lives in `src/App.jsx`.** It is one big file
organized into clearly labeled sections with `// ═══` banner comments. Keep this
single-file structure unless explicitly asked to refactor — it is intentional
for easy upload/deploy by a non-developer.

## Architecture of `src/App.jsx`

Read top to bottom; the banner comments mark each section:

1. **`C`** — design tokens (the color palette object). Use these constants for
   all colors; do not hard-code new hex values when a token fits.
2. **Helpers** — date utilities (`fmtDate`, `dayShift`, `et` = end-time calc) and
   Thai day/month label arrays (`DS`, `DF`, `MO`). `TODAY` is captured once at
   module load.
3. **Static data**:
   - `CLS` — class catalog (id, name, instructor `ins`, time `t`, duration `dur`,
     capacity `cap`, recurring weekday list `days`, color, emoji `ico`).
   - `INIT_MEM` — 5 hardcoded demo members (all PIN `1234`).
   - `buildSessions()` — generates the next 7 days of class sessions from `CLS`,
     keyed `"<classId>_<YYYY-MM-DD>"`, and seeds some demo bookings.
4. **Shared UI primitives** — `Pill`, `Chip` (capacity bar), `Bx` (card), `HR`,
   `Toast`, `Modal`, `DayStrip` (7-day selector). Reuse these instead of building
   new ad-hoc elements.
5. **Screens** — each is a function component:
   - User: `LoginScreen`, `ScheduleView`, `BookingsView`, `CheckinView`, `ProfileView`
   - Admin: `AdminOverview`, `AdminAttend`, `AdminMembers`, `AdminReport`
6. **`App`** (default export, the root) — holds all state and the business logic
   callbacks, renders the header / page content / bottom nav, and routes between
   screens via a `view` string (there is no URL router).

### State model (all in `App`)

- `auth` — `null` (logged out), `{type:"user", mid}`, or `{type:"admin"}`
- `members` — array, mutated copy of `INIT_MEM`
- `sessions` — object keyed by session id; each session has `bk` (array of member
  ids booked) and `att` (map of memberId -> `"present"` | `"noshow"`)
- `view` — current screen string
- `toast` — transient notification

Core logic callbacks (memoized with `useCallback`): `login`, `logout`, `book`,
`cancel`, `checkin`, `markAtt`, `liftBan`. These are passed down as props.

### Business rules baked into the code

- One member, one seat per class (no double booking).
- Capacity-limited bookings; "เต็ม" (full) when `bk.length >= cap`.
- **No-show policy**: admin marks attendance; 3 no-shows auto-suspends a member
  for 14 days. `liftBan` clears suspension and resets `noShow` to 0.
- Demo credentials: members log in with phone + PIN `1234`; admin is
  `admin` / `apex2024`. These are intentionally hardcoded for the demo.

## Conventions to follow

- **Match the existing terse style.** The codebase uses very compact code:
  short prop names (`ins`, `cap`, `bk`, `att`, `cid`, `sid`, `mid`), inline
  arrow functions, ternaries, and array-driven rendering. New code should read
  like its neighbors — don't introduce a verbose or differently-styled section.
- **Styling is inline only.** Add styles as inline `style` objects and pull
  colors from the `C` token object. Do not add CSS files or a styling library.
- **UI text is Thai.** All user-facing strings are Thai; keep new strings Thai
  to match. Emoji are used as icons throughout — follow that pattern.
- **State is immutable-update style.** Use spread updates
  (`setSessions(p => ({...p, [sid]: {...p[sid], ...}}))`); never mutate state in
  place.
- **Mobile-first layout.** The app is constrained to `maxWidth: 440px` and
  centered — it's designed to live in an iframe. Keep that constraint.
- **Keep it a single static front-end.** No data fetching, env vars, or backend
  calls are expected. The "Google Sheets" / "LINE Notify" buttons in
  `AdminReport` are demo-only stubs that just fire a toast.

## Deployment

Framework preset is **Vite**; the build output is `dist/`. The intended flow is
GitHub → Vercel (auto-build) → embed the resulting URL in a Wix `<iframe>`.
Full step-by-step (Thai) lives in `คู่มือ-deploy.md`.

## Git workflow

- Default branch: `main`.
- Commit with clear, descriptive messages; only push/create PRs when the user
  explicitly asks.
</content>
</invoke>
