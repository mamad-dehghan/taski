---
name: Taski App
description: Work on the Taski offline-first todo/calendar PWA in packages/taski — features, Dexie storage, Jalali calendar, kitty UI, routing/state, responsive dashboard, tests and refactors
---

# Taski App

Offline-first todo/calendar PWA. All user data lives in browser IndexedDB; there is no backend. Visible calendar is Jalali, URLs stay Gregorian.

Read first:

- `README.md` — product overview, commands, images.
- `docs/REFACTOR_PLAN.md` — authoritative migration plan and decisions.
- `AGENTS.md` — current-state rules.

## Migration status

Phase 0, Phase 1, Phase 1.5, Phase 2, Phase 3 and Phase 4 are complete: React 19, Vite 6, TypeScript 7, kitty **main @ 726b301** (`git+…#726b301`), storage hardening, clean `TaskiDB`, the kitty UI swap, wouter routing, zustand stores, the responsive AppShell and the month/time grid split.

Remaining phases:

- Phase 5 cleanup. Sync/account is P4b. `weekStartsOn` is deferred until custom week-start math is needed.

Do not half-migrate: if a change touches a target area, either finish that slice or follow the plan phase.

## Commands

Run in `packages/taski`:

```bash
bun install
bun run dev        # Vite :9119, opens /
bun run build      # vite build only, no typecheck
bun run preview
bun run typecheck  # TypeScript 7 on src + vite.config.ts
bun run lint       # ESLint (warnings are the current baseline)
bun run lint:fix
bun run format     # Prettier
bun test           # Bun test runner, tests/ directory
```

- A Husky pre-commit hook runs `lint-staged`: staged TS/JS gets `eslint --fix` + Prettier, other staged text files get Prettier.

- Use **Bun only**. Never run `npm install` here; it previously modified the linked kitty checkout.
- `typescript` is v6 because typescript-eslint does not support TS 7 yet; `@typescript/native` provides the v7 `tsc` used by `typecheck`.

## Source map

- `src/main.tsx` — dayjs + `jalaliday`, providers, app mount.
- `src/app_router.tsx` — flat `<AppLayout><Switch>` with `/dashboard/calendar/:mode/:day`, `/dashboard/setting` and a redirect to today.
- `src/pages/` — `calendar`, `setting`. There is no login page.
- `src/stores/` — `preferences` (persisted hues + calendar system), `taskDialog`, `ui` (active panel).
- `src/components/monthGrid/` — month grid: CSS grid, first two titles + `+N`, phone date + count badge.
- `src/components/timeGrid/` — day/week time grid: `--start`/`--duration` blocks, all-day tasks in the header.
- `src/components/taskTooltip/TaskTooltip.tsx` — shared task tooltip for both grids.
- `src/components/schedule/ScheduleView.tsx` — monthly agenda.
- `src/components/datePicker|timePicker|DateAndTimePicker/` — app-specific pickers; keep after kitty migration.
- `src/components/UI/` — only `Label` and the app-specific anchored `Popup`; generic controls come from kitty.
- `src/providers/theme/` — `ThemePersistence` + legacy hue reader; kitty owns the provider.
- `src/providers/popup/` — anchored popover using kitty `AppLayer`, portals into `#theme-provider`.
- `src/components/dialogs/` — add/edit/show task dialogs + the single `TaskDialogHost`.
- `src/utils/database/` — Dexie setup and CRUD.
- `src/utils/dataModels/` — task, category; profile is type-only reserved for P4b; event/reminder/user are reserved.
- `src/utils/calendar/` — day/week/month builders, route parsing and `calendarDayUrl`/`toRouteDate`.
- `src/providers/layout/` — shell, header, sidebar, responsive panels, search; `responsive.ts` owns the layout tier hook.
- `src/providers/storage/StorageNotice.tsx` — database upgrade/blocking notice.
- `src/providers/errorBoundary/ErrorBoundary.tsx` — root render fallback.
- `tests/` — Bun tests; `bunfig.toml` preloads `fake-indexeddb`.

## Data rules (Dexie)

- DB: `TaskiDB` in `src/utils/database/database.ts`; tables `tasks`, `category` (schema v1). No profile table.
- Persisted task times are epoch milliseconds; convert at the boundary with `convertToTaskModel` / `convertToDexieTaskModel`.
- Reads use `useLiveQuery`; writes go through helpers in `src/utils/database/*`.
- `tasks` is indexed by `startTime`, `endTime`, `categoryId`.
- Use `readTasksInRange` / `readTasksForDays` + `taskDayKey`. They include overlapping tasks and multi-day tasks on every day. Don't query per day in a loop and don't key maps with Jalali-formatted dates.
- Conflicts: per non-null `categoryId`, timed tasks only; all-day and uncategorized never conflict; enforce on create **and** update.
- Seed with awaited `bulkAdd`; never `forEach(async …)`; `populate` is idempotent.
- Theme hues persist in zustand (`taski-preferences`), seeded once from the legacy `taski-theme-hues` key; dark mode is the `darkMode` cookie. There is no profile preference.
- Do not remove `navigator.storage.persist()`, `versionchange`/`blocked` handling, the storage notice or the error boundary.
- No top-level await.
- The old `TodoDB` is not migrated; delete it manually once. There is no login/profile until P4b.

## Calendar and date rules

- URL params are **Gregorian** `YYYY-MM-DD`; display/format through the Jalali calendar.
- Build URLs with `calendarDayUrl` / `toRouteDate` from `utils/calendar/calendar.ts` (Gregorian `YYYY-MM-DD`).
- `calendarSystem` lives in the preferences store and defaults to `jalali`; `CalendarProvider` exposes `dayjsLocal`.
- Never mix calendar instances: don't read Jalali `year/month/date` and set them on a plain `dayjs`. Use `mergeDate` / `mergeTime` from `utils/calendar/dateTime`; trigger buttons show 24-hour `HH:mm`, the time picker popup uses 12-hour with AM/PM.
- DatePicker month/year use kitty `Select` with `hideCaret` inside a small `GroupButton`; keep the app `min-width` override so it fits the picker.
- Import Phosphor icons ending in `Icon` (`PlusCircleIcon`), not the deprecated aliases.
- All-day tasks: normalize to start-of-day / end-of-day and require `end > start`.

## kitty rules

- kitty is a React 19 design system consumed as a pinned git commit:
  `git+https://github.com/mamad-dehghan/kitty.git#726b301eeb2489a651bd200528c002fc5f85558f` (latest `main`; package version 0.2.0 with unreleased changes).
- Do not edit `../kitty` from this repo. Request changes in kitty, push, then bump the pin.
- Never run `npm install`; Bun installs a copy into `node_modules`.
- Keep `resolve.dedupe: ["react", "react-dom"]`.
- If kitty exports it, delete the taski copy and use kitty. The active UI is already on kitty.
- Keep only what kitty lacks: date/time pickers, `Label`, the anchored `Popup` (kitty `AppLayer` + app `placeFinder`), calendar grid, layout and task dialogs.
- Import SCSS via `@use "kitty/scss/<module>"`; use HSL role tokens (`hsl(var(--primary))`), not hardcoded colors.
- Overlays portal into `#theme-provider`; `useHistoryLockAbility()` is mounted in `AppRouter`.

## Routing and state

- wouter: `Switch`, `Route`, `Redirect`, `useLocation`, `useRoute`. The router is flat: `<AppLayout><Switch>…</Switch></AppLayout>`; do not add an outer `Switch`/`Route`.
- `AppLayout` takes `children`; there is no `<Outlet>`.
- `useCalendarRoute()` reads `:mode/:day`; invalid params redirect to today.
- URL params are the source of truth for the selected day/mode.
- zustand only for:
  - `usePreferencesStore` (persisted): theme hues, calendar system. `weekStartsOn` is deferred.
  - `useTaskDialogStore`: current task + show/edit mode; one dialog host in `AppLayout`.
  - `useUiStore`: active side panel.
- Do not move tasks/categories into zustand.

## Responsive shell

- phone `<600px`, tablet `600–1023px`, desktop `≥1024px`; `useLayoutTier` maps `window.innerWidth` to the tier.
- Keep the custom rail + taski logo on desktop/tablet; hide the rail on phones and use the custom bottom nav.
- Panels: inline on desktop, kitty `Drawer` on tablet, `BottomSheet` on phone; never squeeze the calendar column. Escape and Back close overlay panels.
- Month cells on phones: date + count badge, 44px date target; desktop/tablet show two titles + `+N`.
- Search on tablet/phone uses the anchored popup (header input hidden); a `SearchInput` sheet is still open.
- PWA: `100dvh`, safe-area insets, 44px targets, no hover-only tooltips on touch; rail and bottom-nav icons need aria-labels.

## Calendar grid

- Data-first: one `readTasksForDays` per visible range; always `tasksByDay.get(dayKey) ?? []`.
- `MonthGrid`/`MonthCell`: CSS grid; at most two task titles + one `+N`; no `reduceRight`, `Wrap`, or per-task "and N other" strings.
- `TimeGrid`/`DayColumn`/`TaskBlock`: positions via `--start`/`--duration` over a 24h day; all-day tasks stay in the header.
- One `useCategoriesById` live query per grid; reuse `TaskTooltip`, do not add per-task category queries.
- ScheduleView, DatePicker badges, CalendarPanel and SearchBar already use one range query + in-memory grouping.

## Reserved

`src/utils/dataModels/event.ts`, `reminder.ts`, `user.ts`, `test.json` are intentional scaffolding for Events, Reminders and sync. Don't delete them. Normalize them to Dexie conventions before implementing.

## Verification

- `bun run build` succeeds.
- `bun run typecheck` is 0.
- `bun test` covers storage/date changes.
- Manual matrix: 4 views × Jalali/Gregorian × light/dark × add/edit/delete/all-day/multi-day × phone/tablet/desktop.
- Update README/AGENTS/plan when behavior or public structure changes.
