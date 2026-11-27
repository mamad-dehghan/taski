# Taski refactor plan

Status: **Phases 0, 1 and 1.5 complete** — toolchain upgraded, storage hardened, and the DB reset to a clean `TaskiDB` schema without a profile table. Next: Phase 2 kitty UI wiring.

Decisions locked:

- Harden IndexedDB broadly (no single reported repro).
- Task conflicts are rejected **per category**.
- Theme hues live in `localStorage`; dark mode stays in the kitty `darkMode` cookie.
- kitty is consumed as a **pinned `git+https` commit**; kitty itself is not edited from this repo.
- Keep the custom dashboard identity (rail + taski logo), but make it responsive in three tiers.
- Use **wouter** for routing and **zustand** only for UI/preferences.
- Replace every in-repo component that kitty already provides; keep only components kitty does not have.

## Kitty dependency

kitty repo: `https://github.com/mamad-dehghan/kitty.git`

Pinned in `package.json`:

```
git+https://github.com/mamad-dehghan/kitty.git#8b2b8d72be0a4f76b80c43aea4b2ba941427f122
```

That commit is kitty **v0.2.0** and includes the clean `tsc` + `useTheme` export changes. Bump it deliberately when kitty changes; never point at a branch.

Rules:

- Bun only. `npm install` in taski previously modified the linked kitty checkout; never use npm here.
- The git install is a copy in `node_modules`; installing taski cannot modify `packages/kitty`.
- Keep `resolve.dedupe: ["react", "react-dom"]`.
- Offline fallback: `bun pm pack` in kitty and depend on `file:./vendor/kitty-<version>.tgz`.
- Snapshot semantics: kitty changes require a new push/pack + reinstall; there is no live kitty HMR in taski.

## Phase 0 — toolchain baseline

Status: **done**.

- [x] Add kitty as a pinned `git+https` dependency (v0.2.0, `8b2b8d7`).
- [x] React 19 + `react-dom` 19 + `@types/react*` 19.
- [x] Vite 6 + `@vitejs/plugin-react-swc` 4.3 + `vite-plugin-pwa` 0.21.
- [x] TypeScript 5.9 + `moduleResolution: "Bundler"`.
- [x] `resolve.dedupe: ["react", "react-dom"]` in `vite.config.ts`.
- [x] Scripts: `typecheck` and `test` (`bun test`); smoke test in `tests/`.
- [x] Removed the `@types/node` parse failure via the TypeScript upgrade.
- [x] App still works on the old UI; only toolchain and compatibility fixes changed.
- [x] Fixed React 19 `ReactNode`/className issues and Vite 6 Sass import paths surfaced by the upgrade.

Acceptance met: `bun run typecheck` = 0 errors, `bun run build` succeeds, `bun test` passes, dev smoke test covered day view, settings and task dialog with no console errors. Kitty typecheck is clean at v0.2.0.

## Phase 1 — storage hardening

Status: **done**.

### Schema (final after Phase 1.5)

```ts
super("TaskiDB");
this.version(1).stores({
  tasks: "++id, startTime, endTime, categoryId",
  category: "++id, title",
});
```

- Tables are `tasks` and `category`; there is no profile table.
- The previous v1/v2 `TodoDB` is intentionally not migrated. The app opens a fresh `TaskiDB`; delete the old `TodoDB` once in DevTools.
- No `&title` unique index: uniqueness is checked in a transaction.
- The old `[startTime+endTime]` index is gone; code uses the new indexes.

### Queries (`src/utils/database/task.ts`)

- `readTasksInRange(start, end)` uses `startTime` and filters `endTime > start`, so tasks that started earlier still appear.
- `readTasksForDays(days)` runs one query and returns `Map<dayKey, TaskModel[]>`; multi-day tasks appear on every overlapping day.
- `taskDayKey(date)` is the single Gregorian `YYYY-MM-DD` key helper; never key a map with a Jalali-formatted day.
- One `useLiveQuery` per visible range in `ACell`, `ScheduleView`, `DatePicker` badges and `CalendarPanel`.
- Date picker badges are live and derive from the same range map.

### Seed

- Seed uses awaited `bulkAdd`; `populate` is idempotent and only runs on a fresh database.
- The seed contains categories and tasks only.
- Writes surface errors through the existing toast system.

### Conflict rule (per category)

- Reject when: same non-null `categoryId`, both timed (`!isAllDay`), intervals overlap.
- Uncategorized and all-day tasks never conflict.
- Enforced on create and update; update excludes its own id.
- Covered by tests for same/different category, uncategorized, all-day and self-edit.

### Settings boundary

- Hues → `localStorage` under `taski-theme-hues`.
- Dark mode → the `darkMode` cookie.
- No profile preference migration; profile is gone.
- Top-level await and the Vite top-level-await workaround are gone.

### Robustness

- `navigator.storage.persist()` is requested.
- `versionchange` closes the DB and shows a reload notice; `blocked` shows an update notice.
- Root error boundary around the router.
- No unhandled promise rejections from storage writes.

### Tests (`bun test` + `fake-indexeddb`)

- `TaskiDB` has only `tasks` and `category`; no profile table.
- Seed runs once / populates on open.
- Duplicate category rejection and id lookup.
- Range query includes overlapping tasks and excludes boundary tasks.
- Multi-day grouping and empty days.
- Per-category conflicts, all-day exclusion and self-edit.
- Theme storage round-trip and invalid storage.
- Storage event dispatch.

Acceptance met: reload persistence, multi-day tasks visible on every day, no duplicate/conflicting writes, `bun test` green, `typecheck` 0, build clean.

## Phase 1.5 — clean schema reset

Status: **done**.

- New database name **`TaskiDB`**, version 1, with only `tasks` and `category`.
- Dropped the unused profile table and all profile/login/account UI:
  - `Login` page and `/login` route
  - sidebar account menu and login entry
  - `ProfileSection` in settings
  - profile DB helpers and tests
- Removed the legacy `profile.preference` theme migration.
- No data migration: the old `TodoDB` is ignored and can be deleted manually.
- `src/utils/dataModels/profile.ts` remains as a type-only reserved model for P4b.

Acceptance met: fresh browser DB `TaskiDB` contains only `category`/`tasks`; 3 categories and 5 tasks seeded; `/login` redirects to today; no console errors.

## Phase 2 — kitty wiring

### Providers and hooks (`src/main.tsx`)

```tsx
<ThemeProvider>
  <TooltipProvider>
    <ToastProvider>
      <AppRouter />
    </ToastProvider>
  </TooltipProvider>
</ThemeProvider>
```

- Mount kitty's `useHistoryLockAbility()` once in the router.
- Delete `src/providers/{theme,toast,tooltip,dialogProvider,appLayer}` and the matching hooks.
- Keep `CalendarProvider` only if it is still needed after wouter; otherwise replace with `useCalendarRoute()`.
- kitty `ThemeProvider` requires `#theme-provider` for portals; never render overlays outside it.

### Component replacement

Delete and use kitty:

- Actions: `UI/button`, `UI/iconButton`, `UI/fab`, `UI/groupButtons` → `Button`, `IconButton`, `FAB`, `FABMenu`, `GroupButton`.
- Inputs: `UI/input`, `UI/select`, `UI/switch`, `UI/checkBox`, `UI/chip` → kitty equivalents (`Select` options use `label`, `Input` has built-in `label`).
- Display: `UI/menu`, `UI/dialog`, `UI/divider`, `UI/badge`, `UI/tooltip` → `Menu`, `Modal`, `Divider`, `Badge`, `Tooltip`.
- Helpers: `UI/Shrink` → `Collapse`; `tagInput` → `MultiItemInput`.
- Unused: `UI/radio`, `UI/range` → delete (or kitty `RadioButton` if needed).

Keep:

- `datePicker`, `timePicker`, `DateAndTimePicker` (calendar domain).
- `UI/Label` (kitty has no Label).
- `UI/Popup` as a thin anchored popover; reimplement internals on kitty `AppLayer` + `PlaceFinder` instead of a second overlay system.
- Calendar grid, schedule view, task dialogs/layout (app-specific).
- `sidebarItem` unless the responsive shell replaces it.

### SCSS

- Replace `@use "../../providers/theme/*"` with `@use "kitty/scss/{palette,typography,elevation,breakpoint,animation}"`.
- Delete duplicated palette/typography/elevation/transition/index SCSS.
- Update app-specific styles to kitty tokens: `hsl(var(--primary))`, `element--*` classes, `.as-root`.
- Remove the `/app` demo route and `src/App.tsx`.

Acceptance: all four views, task dialogs, settings, dark mode, hue changes, menus and tooltips work on kitty; typecheck is 0.

## Phase 3 — wouter + zustand + responsive shell

### Wouter

```tsx
<Switch>
  <Route>
    <AppLayout>
      <Switch>
        <Route path="/dashboard/calendar/:mode/:day" component={CalendarPage} />
        <Route path="/dashboard/setting" component={Setting} />
        <Route><Redirect to={todayUrl} /></Route>
      </Switch>
    </AppLayout>
  </Route>
</Switch>
```

- Replace `BrowserRouter`, `Routes`, `Navigate`, `Outlet`, `useNavigate`, `useParams`.
- `AppLayout` takes `children`; no `Outlet`.
- `useCalendarRoute()` uses `useRoute("/dashboard/calendar/:mode/:day")`. This also fixes the duplicate `CalendarProvider` in `main.tsx`, which sat above the routes and never received params.
- Validate `:mode` and `:day`; invalid URL redirects to today.
- Keep URL params as the source of truth for the selected day and mode.

### Zustand (only where needed)

1. `usePreferencesStore` (`persist`): `themeHues`, `calendarSystem` (`jalali | gregory`), `weekStartsOn`. Feeds kitty `ThemeProvider` via `modify` / `overrideTheme`; replaces the manual theme storage wrapper. Dark mode stays kitty's cookie.
2. `useTaskDialogStore`: `task`, `mode` (`show | edit | null`), `openShow`, `openEdit`, `close`. One `<TaskDialogHost>` in `AppLayout`; delete ref plumbing and per-view hosts.
3. `useUiStore`: `activePanel` (`calendar | categories | null`), no persistence.

Do not move tasks/categories into zustand; Dexie + `useLiveQuery` stays the data layer.

### Responsive AppShell

Breakpoints (app-owned): phone `< 600px`, tablet `600–1023px`, desktop `≥ 1024px`.

| | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Rail | 72px, logo | 64px, logo | hidden |
| Logo | rail top | rail top | header |
| Panels | inline, 320–360px | kitty `Drawer` overlay | kitty `BottomSheet` |
| Navigation | rail | rail | bottom nav |
| Month cell | 2 tasks + `+N` | 2 tasks + `+N` | date + count badge; tap opens day |
| Add | kitty `FAB` | kitty `FAB` | center button in bottom nav |
| Search | inline | icon + popover | kitty `SearchInput` sheet |

- Panels must never expand/squeeze the calendar column on tablet/phone.
- `useMediaQuery` only chooses `Drawer` vs inline panel; layout stays CSS-driven.
- Bottom nav is a custom `<nav>` (kitty has no bottom nav) using kitty `IconButton`/tokens.
- PWA: `100dvh`, `env(safe-area-inset-bottom)`, 44px targets, aria-labels instead of hover tooltips on touch.
- Keep the current visual identity: rail, logo, header, FAB on desktop.

Acceptance: no overflow at 360, 390, 768, 1024 and 1440 widths; panels open/close with Back/Escape; PWA standalone looks correct.

## Phase 4 — calendar grid refactor

Goal: replace the heavy ACell markup with a data-first grid; apply the same pattern elsewhere.

### Data

```ts
const tasksByDay = useLiveQuery(() => readTasksForDays(days), [days]) ?? new Map();
const categories = useCategoriesById(); // one live query
```

### Components

- `MonthGrid` + `MonthCell`: CSS grid, no absolute positioning.
- `TimeGrid` + `DayColumn` + `TaskBlock`: day/week only; blocks positioned with `--start`/`--duration`.
- Split month vs day/week rendering instead of one conditional `OneDay`.

### Straight month cell

```tsx
const dayTasks = tasksByDay.get(dayKey) ?? [];
const visible = dayTasks.slice(0, 2);
const more = dayTasks.length - visible.length;
```

Render date + up to two titles + a single `+N`. No `reduceRight`, no `Wrap`, no "and N other todo(s)" per task. On phones show only the date and a count badge.

### Bugs to fix in this phase

- `dayTask[index]` can be `undefined` on view switches; always `?? []`.
- Timed task height uses `10 * 60 * 60 * 24` (10 days); use 24h.
- `SingleTodo` performs one category live query per task; pass a category map.
- `useWeekObject` / `useDayObject` have `[]` dependencies; use `[date]`.
- Mirroring live queries into state in `ACell`; return the query result directly.
- Multi-day tasks render only on the start day; render on each overlapping day.

### Same pattern elsewhere

- `ScheduleView`: one range query + grouping, no `Promise.all` per day.
- `DatePicker`: range-based badge set.
- `CalendarPanel`: `useLiveQuery` instead of manual `useEffect`.
- `SearchBar`: one query + in-memory filtering.
- `AppHeader` / navigation: wouter, no duplicated date parsing.

Acceptance: month counts match the data, multi-day tasks visible on every day, no per-day N+1 queries, no layout hacks.

## Phase 5 — stabilize and cleanup

- Fix `DateAndTimePicker` Jalali/Gregorian mix (verified: picking 21 Ordibehesht 1403 produced a Date in year 1403 AD). Add a regression test.
- Normalize all-day tasks: start-of-day/end-of-day, hide time sections, require `end > start`.
- Validate `:day` URLs; reject invalid dates.
- Remove 88 `console.log`s, commented blocks and dead files.
- Remove unused deps (`uuid`, `focus-trap-react` once popup/dialog are gone, `prop-types`, `colortranslator` if settings no longer need it).
- Loading/empty/error states for all views; toasts on every write.
- `App.tsx` demo harness removed; kitty demos are the component playground.
- Update README/AGENTS/skill once the migration lands.

QA matrix: 4 views × Jalali/Gregorian dates × light/dark × add/edit/delete/all-day/multi-day × phone/tablet/desktop.

## Feature roadmap (after the refactor)

| Priority | Features |
| --- | --- |
| P1 — data safety & core UX | JSON export/import (versioned), undo delete via toast action, recurring tasks (`daily/weekly/monthly` + interval/until), category CRUD with reassignment, search results that navigate to tasks |
| P2 — reminders & PWA | per-task reminders + foreground Notification API, install/update prompts, offline fallback page, quick-add FAB |
| P3 — calendar polish | drag/drop + resize, real day/week timeline with current-time indicator and overlap columns, fa/en i18n + RTL, Jalali/Gregorian toggle, keyboard shortcuts/a11y audit |
| P4a — events & export | separate `EventModel`, ICS import/export |
| P4b — sync/account | stable UUIDs, `account` table (uid, name, email, avatar, timestamps), backend, auth. Normalize the reserved event/reminder/user models first |

## Risks / open items

- Kitty is pinned at v0.2.0; bumping requires a kitty push + reinstall in taski.
- Git install needs network on a clean install; use the tarball fallback if offline installs are mandatory.
- React 19 upgrade verified in Phase 0/1 (build, typecheck, runtime smoke); watch formik/dexie-react-hooks peer issues as the UI migrates.
- `TaskiDB` is a fresh v1 database; the old `TodoDB` is not migrated and remains orphaned until manually deleted.
- There is no profile/login until P4b. `profile.ts` is type-only reserved.
- Storage tests use `fake-indexeddb`; test a real browser DB before release.
- kitty `Modal` uses `document.startViewTransition`; keep a fallback for unsupported browsers.
- Tests run with `bun test`; `bunfig.toml` preloads `fake-indexeddb`.
