# Taski refactor plan

Status: **Phases 0–4 complete.** Next is Phase 5 — stabilize and cleanup. Feature work starts after that.

## Locked decisions

- Harden IndexedDB broadly (no single reported repro).
- Task conflicts are rejected **per category**.
- Theme hues live in `localStorage`; dark mode stays in the kitty `darkMode` cookie.
- kitty is consumed as a **pinned `git+https` commit**; kitty itself is not edited from this repo.
- Keep the custom dashboard identity (rail + taski logo), responsive in three tiers.
- Use **wouter** for routing and **zustand** only for UI/preferences.
- Replace every in-repo component that kitty already provides; keep only what kitty lacks.

## Current invariants

### Storage

```ts
super("TaskiDB");
this.version(1).stores({
  tasks: "++id, startTime, endTime, categoryId",
  category: "++id, title",
});
```

- `TaskiDB` v1 has only `tasks` and `category`; there is no profile table. `profile.ts` is a type-only reserved model for P4b.
- Task times are epoch milliseconds in Dexie; convert with `convertToTaskModel` / `convertToDexieTaskModel` at the boundary.
- Read calendars through `readTasksInRange` / `readTasksForDays` + `taskDayKey`; one live query per visible range. Multi-day tasks appear on every overlapping day.
- Conflicts: same non-null `categoryId`, both timed, intervals overlap. All-day and uncategorized tasks never conflict. Enforced on create and update.
- Seed uses awaited `bulkAdd`; `populate` is idempotent and only runs on a fresh database.
- Persistence safety: `navigator.storage.persist()`, `versionchange`/`blocked` notices, root error boundary, no top-level await, write errors surface through toasts.
- The old `TodoDB` is not migrated; delete it manually once.
- Hues persist in `localStorage` (`taski-theme-hues`), dark mode in the `darkMode` cookie, no profile preference.

### Routing and state

- Routes: `/dashboard/calendar/:mode/:day` (`day | week | month | schedule`, Gregorian `YYYY-MM-DD`) and `/dashboard/setting`; anything else redirects to today.
- `useCalendarRoute()` validates mode and day; malformed or normalized dates redirect to today.
- Build links with `calendarDayUrl` / `toRouteDate`. Never format a localized (Jalali) dayjs into a URL. Use `mergeDate` / `mergeTime` for pickers.
- URL params own the selected day and mode.
- zustand only for `preferences` (hues + calendar system), `taskDialog` and `ui`. Dexie + `useLiveQuery` stays the data layer.

### UI

- Generic controls come from kitty. App-owned: date/time pickers, `Label`, the anchored `Popup` (kitty `AppLayer`, portals into `#theme-provider`), month/time grids and task dialogs.
- Calendar data: one `readTasksForDays` range and one `useCategoriesById` per grid; shared `TaskTooltip`; no category query per task.
- `MonthGrid`: CSS grid, first two titles + `+N`; phones show date + count badge and a 44px date target.
- `TimeGrid`: day/week, timed blocks positioned with `--start`/`--duration` over a 24-hour day; all-day tasks sit in the header; cross-day blocks are clipped at the column edge.
- The app content area (`.app`) is the scroll container; grid headers are sticky. Hour rows are `minmax(40px, 1fr)` and month rows `minmax(6rem, 1fr)` so rows stretch on tall screens. Do not add inner grid scroll containers: header and column widths then drift.
- Breakpoints: phone `< 600px`, tablet `600–1023px`, desktop `≥ 1024px`. Panels are inline / kitty `Drawer` / kitty `BottomSheet`; phones use the bottom nav and its add button, desktop/tablet use the `FAB`.
- PWA: `100dvh`, safe-area insets, 44px targets, aria labels instead of hover-only tooltips.
- Search below 1024px uses the anchored popup; the results UI is still missing.

### kitty

- Pinned to the latest `main` commit: `git+https://github.com/mamad-dehghan/kitty.git#726b301eeb2489a651bd200528c002fc5f85558f` (package version 0.2.0 with unreleased changes). Bump deliberately; never point at a branch.
- Bun only. `npm install` here previously modified the linked kitty checkout.
- Keep `resolve.dedupe: ["react", "react-dom"]` in `vite.config.ts`.
- Offline fallback: `bun pm pack` in kitty, then depend on `file:./vendor/kitty-<version>.tgz`.
- Snapshot semantics: kitty changes need a new push/pack + reinstall; there is no live kitty HMR in taski.

## Phase 5 — stabilize and cleanup

- Normalize all-day tasks: save start-of-day/end-of-day, require `end > start`, and keep the time controls hidden.
- Remove the ~23 `console.*` calls, commented blocks and dead helpers/files.
- Remove unused dependencies (`prop-types` today; re-check the rest during cleanup).
- Add loading, empty and error states across the four views; audit toasts on every write.
- QA matrix: 4 views × Jalali/Gregorian × light/dark × add/edit/delete/all-day/multi-day × phone/tablet/desktop.

## Feature roadmap

| Priority                   | Features                                                                                                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1 — data safety & core UX | JSON export/import (versioned), undo delete via toast action, recurring tasks (`daily/weekly/monthly` + interval/until), category CRUD with reassignment, render search results and navigate to the task/day |
| P2 — reminders & PWA       | per-task reminders + foreground Notification API, install/update prompts, offline fallback page, quick-add FAB                                                                                               |
| P3 — calendar polish       | drag/drop + resize, current-time indicator and overlap columns, fa/en i18n + RTL, Jalali/Gregorian toggle, keyboard shortcuts/a11y audit                                                                     |
| P4a — events & export      | separate `EventModel`, ICS import/export                                                                                                                                                                     |
| P4b — sync/account         | stable UUIDs, `account` table (uid, name, email, avatar, timestamps), backend, auth. Normalize the reserved event/reminder/user models first                                                                 |

## Risks / open items

- kitty is pinned to a `main` commit (726b301); bumping needs a kitty push + reinstall. A clean git install needs network; use the tarball fallback for offline installs.
- The anchored popup is app-owned but uses kitty `AppLayer` and portals into `#theme-provider`; keep that behavior when touching overlays.
- Phone/tablet search still uses the anchored popup (header input hidden under 1024px); the `SearchInput` sheet is still open.
- `weekStartsOn` is not in the preferences store; it needs custom week-start math before the toggle is useful.
- `TaskiDB` is a fresh v1 database; the old `TodoDB` stays orphaned until deleted manually.
- There is no profile/login until P4b.
- Storage tests use `fake-indexeddb`; test a real browser DB before release.
- Overlapping timed tasks share one column, and cross-day blocks are clipped at midnight. Both are intentional until the P3 timeline work.
- There are no automated DOM/layout tests; grid or scroll changes need a browser check.
