# AGENTS.md

Taski is an offline-first todo/calendar SPA with **all user data in browser IndexedDB via Dexie**. There is no backend, account or sync yet; the app is implicitly single-user.

Read `.opencode/skills/taski/SKILL.md` for the working rules and `docs/ROADMAP.md` for the feature roadmap. The React 19 / Vite 6 / TypeScript 7 / kitty migration is complete.

Locked decisions: harden IndexedDB broadly; conflicts are per category; theme hues in `localStorage` and dark mode in the kitty cookie; kitty is a pinned `git+https` snapshot; keep the custom rail/logo but make it responsive; wouter owns URL state; zustand only for UI/preferences; replace every component kitty already exports.

## Commands

Run from `packages/taski` unless noted.

- Install: `bun install` in this package. Each package owns its `bun.lock`; there is no root workspace, so don't install from `C:\Code\root`. Use Bun only — never run `npm install` here (it previously modified the linked kitty checkout). Do not add yarn/npm lockfiles.
- Dev server: `bun run dev` — Vite on port **9119**, opens `/` (the app redirects to today's day view).
- Build: `bun run build` — this only runs `vite build`; it does **not** type-check.
- Typecheck: `bun run typecheck` — runs the TypeScript 7 compiler on the app and `vite.config.ts`.
- Lint: `bun run lint` / `bun run lint:fix` — ESLint flat config. Warnings are the current baseline.
- Format: `bun run format` — Prettier.
- Pre-commit: `bun install` runs `husky`; `lint-staged` auto-fixes staged `*.{ts,tsx,js,mjs,cjs}` with ESLint + Prettier and formats other staged text files with Prettier.
- Tests: `bun test` (Bun's runner; tests live in `tests/`, `bunfig.toml` preloads `fake-indexeddb`).
- Toolchain: `typescript` is v6 (the API typescript-eslint needs); `@typescript/native` supplies the v7 `tsc` used by `typecheck`.

## App structure

- `src/main.tsx`: registers `jalaliday`, then mounts kitty `ThemeProvider` → `ThemePersistence` → `TooltipProvider` → `ToastProvider` → `PopupProvider` → `ErrorBoundary` → `AppRouter`. `ThemePersistence` saves hues to the preferences store.
- Real app: `/dashboard/calendar/:mode/:day`, where `mode` is `day | week | month | schedule` and `day` is **Gregorian** `YYYY-MM-DD`. Also `/dashboard/setting`. There is no `/login`.
- `AppRouter` wraps `<AppLayout><Switch>…</Switch></AppLayout>` (no outer `Switch`/`Route`) in wouter `<Router base={import.meta.env.BASE_URL without trailing slash}>` for sub-path deploys; `AppLayout` places `CalendarProvider` once below the routes. Anything else redirects to today's day view. The `/app` demo was removed.
- `CalendarProvider` reads the route through `useCalendarRoute()` (`useRoute("/dashboard/calendar/:mode/:day")`), validates mode/day and redirects invalid URLs to today.
- Calendar flow: `pages/calendar/Calendar.tsx` → `components/monthGrid/MonthGrid.tsx`, `components/timeGrid/TimeGrid.tsx`, and `components/schedule/ScheduleView.tsx` for the monthly agenda. Tasks are read once per visible range and grouped by `taskDayKey`; category colors come from one `useCategoriesById` live query.
- Task dialogs share the single `components/dialogs/TaskDialogHost.tsx` mounted in `AppLayout`, driven by `useTaskDialogStore`; task writes go through `utils/database/task.ts`; dialogs use kitty `Modal`.
- `src/stores/`: `preferences` (persisted theme hues + calendar system), `taskDialog` (show/edit) and `ui` (active side panel). Do not put Dexie data in zustand.
- Layout: `providers/layout/app_layout.tsx` owns the shell, add-task dialog and bottom nav; `app_side_panel.tsx` renders inline on desktop, kitty `Drawer` on tablet and `BottomSheet` on phone via `useLayoutTier`.
- `src/components/UI` now contains only `Label` and the app-specific anchored `Popup`. Generic controls come from `kitty`.
- `src/providers/storage/StorageNotice.tsx` shows database upgrade/blocking notices; `src/providers/errorBoundary/ErrorBoundary.tsx` wraps the router; `src/providers/popup` uses kitty `AppLayer`.
- `src/providers/*` holds layout, calendar, theme persistence, popup and storage providers; `src/utils/{database,dataModels,calendar}` domain and persistence.

## IndexedDB / Dexie

- Single DB named **`TaskiDB`**, defined in `src/utils/database/database.ts` (tables `tasks`, `category`; schema version 1, no profile table). Tasks are indexed by `startTime`, `endTime`, `categoryId`.
- Task times are stored as epoch milliseconds (`DexieTaskModel`), not `Date`. Convert at the DB boundary with `convertToTaskModel` / `convertToDexieTaskModel` in `src/utils/database/task.ts`.
- Read calendar tasks through `readTasksInRange` / `readTasksForDays`; they include tasks that started earlier and overlap the range, and group multi-day tasks on every overlapping day. Don't reintroduce the old `[startTime+endTime]` between-query or per-day loops.
- Conflicts are per non-null `categoryId`, timed tasks only; uncategorized and all-day tasks never conflict. Enforce on create and update (exclude the edited id).
- `db.on("populate")` seeds sample categories/tasks on first open with awaited `bulkAdd`; `populate` is idempotent. To reset during development, delete `TaskiDB` in DevTools → Application → IndexedDB. The legacy `TodoDB` is not migrated; delete it once manually. Schema changes need `this.version(n).stores(...)` plus migration tests.
- UI reads use Dexie's `useLiveQuery`; writes go through helpers in `src/utils/database/*` so the UI updates reactively. One live query per visible range.
- Theme hues persist in zustand (`taski-preferences`), seeded once from the legacy `taski-theme-hues` key; dark mode stays in the `darkMode` cookie. There is no profile preference anymore.
- There is no top-level await; don't reintroduce it. `navigator.storage.persist()`, `versionchange`/`blocked` notices and the root error boundary are part of the storage safety net.

## Reserved domain models

- `src/utils/dataModels/event.ts`, `reminder.ts`, `user.ts`, and `test.json` are intentional scaffolding for planned Events, Reminders, and user sync. Do not delete them as dead code.
- `src/utils/dataModels/profile.ts` is a **type-only reserved model** for the future sync/account phase; there is no profile table today.
- Login/sync across browsers is deferred to P4b. When implementing it, add a real account/profile table, normalize the models to the Dexie conventions (`id`, epoch-millisecond persisted timestamps, consistent tags) and plan stable IDs (UIDs) for sync.
- Reminder delivery is planned for foreground OS notifications while the PWA is open; no notification backend exists.

## Calendar/date gotchas

- The displayed calendar is Jalali/Persian by default (`calendarSystem` in the preferences store; `main.tsx` extends dayjs with `jalaliday`). Use the context's `dayjsLocal(dayjs(...))` for display/formatting.
- URL date params are always Gregorian. Build links with `calendarDayUrl` / `toRouteDate` from `utils/calendar/calendar.ts` (see `providers/layout/app_header.tsx`). Formatting a localized dayjs directly into a URL produces wrong routes.
- `TaskModel` uses real `Date` objects; only the Dexie model uses numbers.
- Date selection uses `mergeDate` / `mergeTime` from `utils/calendar/dateTime`; never copy Jalali year/month/date onto a Gregorian `dayjs`. Trigger buttons show 24-hour `HH:mm`; the time picker popup uses a 12-hour clock with AM/PM.
- The date picker month/year controls use kitty `Select` with `hideCaret` inside a small `GroupButton`; the app overrides `Select`'s `min-width` so it fits the picker.
- Import Phosphor icons whose names end in `Icon` (`PlusCircleIcon`, not `PlusCircle`); the old aliases are deprecated.

## Kitty dependency

- Pinned: `"kitty": "git+https://github.com/mamad-dehghan/kitty.git#726b301eeb2489a651bd200528c002fc5f85558f"` (latest `main`; package version 0.2.0 with unreleased changes). Bump deliberately; never point at a branch.
- kitty is installed as a copy in `node_modules`; this package must never modify `../kitty`.
- Use Bun only. Never run `npm install` here.
- Keep `resolve.dedupe: ["react", "react-dom"]` in `vite.config.ts`.
- Active UI uses kitty. Delete any in-repo component that kitty exports; keep only what kitty lacks: date/time pickers, `Label`, the thin anchored `Popup` (built on kitty `AppLayer`), calendar grid/layout and task dialogs.
- Offline fallback: `bun pm pack` in kitty, then depend on `file:./vendor/kitty-<version>.tgz`.

## Conventions

- Components are folders with a PascalCase `.tsx` and a matching `.scss`, imported as a side effect (`import "./x.scss"`). Most exports are named.
- Styling uses kitty SCSS (`@use "kitty/scss/<module>"`) and kitty enums (`colorMode`, `fill`, `size`); app-specific SCSS uses `hsl(var(--...))` role tokens. Do not reintroduce the deleted `src/providers/theme/types.ts`.
- TypeScript is strict. There is no `baseUrl`; use relative imports.
- Routing/state: wouter owns URLs (selected day/mode stays in the URL); zustand only for preferences, the task dialog and the active side panel. Don't put Dexie data in zustand.
- Shell: keep the custom rail + taski logo on desktop/tablet; phone uses a bottom nav and overlay panels. Breakpoints are app-owned: phone `<600px`, tablet `600–1023px`, desktop `≥1024px`. Panels must not squeeze the calendar column on tablet/phone.
- `dev-dist/` is generated PWA dev output and is ignored. Don't hand-edit it or commit it. `dist/` is also ignored.

## Deployment

The app builds to static output in `dist/`. The base path defaults to `/`; `VITE_BASE_PATH=/taski/` deploys under a sub-path. Vite (`base`), wouter (`Router base`), the HTML asset links (`%BASE_URL%`) and the PWA manifest (`scope`, `start_url`) all follow that base. Build assets imported from JS, never hardcoded `/asset` `src` attributes, so sub-path deploys don't 404.

- **Vercel:** <https://taski-sigma.vercel.app> — build `bun run build`, output `dist/`, no env vars. `vercel.json` rewrites every path to `/` so SPA deep links resolve.
- **GitHub Pages:** <https://mamad-dehghan.github.io/taski/> — `.github/workflows/deploy.yml` builds with `VITE_BASE_PATH=/taski/`, copies `dist/index.html` to `dist/404.html` (SPA fallback for deep links before the service worker installs) and deploys on pushes to `master`. Pages must be set to deploy from GitHub Actions.
- **PWA:** `generateSW` precaches the app shell and registers a `NavigationRoute` fallback to `index.html`, so deep links work offline on both hosts. No IndexedDB config is host-specific; storage is per origin, so the two demos keep separate data.
- Test a sub-path build locally with `MSYS_NO_PATHCONV=1 VITE_BASE_PATH=/taski/ bun run build && bun run preview` on Windows, otherwise Git Bash rewrites `/taski/` into a Windows path.

## Documentation

- `README.md` — product overview, routes, data/storage behavior, images.
- `docs/ROADMAP.md` — feature roadmap and open risks.
- `.opencode/skills/taski/SKILL.md` — working rules and source map for agents.
