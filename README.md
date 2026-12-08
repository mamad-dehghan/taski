# Taski

An offline-first **todo / calendar** app. Everything — categories and tasks — lives in **IndexedDB**, so there is no backend, no account and no network needed after the first load. The visible calendar is Persian (Jalali), while URLs stay Gregorian.

> **Refactor in progress.** Phases 0, 1, 1.5, 2, 3 and 4 are complete: React 19 + kitty main @ 726b301 (`git+https://github.com/mamad-dehghan/kitty.git#726b301`), IndexedDB hardening, a clean `TaskiDB` schema, the kitty UI swap, wouter routing, zustand stores, the responsive shell and the month/time grid split. Phase 5 cleanup is next; sync/account is planned last. See [AGENTS.md](AGENTS.md) and [docs/REFACTOR_PLAN.md](docs/REFACTOR_PLAN.md).

## Features

- **Calendar views:** day, week, month and a monthly agenda (schedule) view.
- **Persian calendar:** Jalali calendar via `jalaliday`; URLs keep Gregorian `YYYY-MM-DD` dates.
- **Task management:** add, edit and show task dialogs, categories, start/end date-time, all-day tasks and tags.
- **Data backup:** versioned JSON export/import of all categories and tasks from settings.
- **Date picker:** single-day and range select, Persian or Gregorian calendar, controlled or uncontrolled.
- **Settings:** appearance and data preferences.
- **Theming:** light/dark mode plus customizable hues.
- **Offline & installable:** PWA built with `vite-plugin-pwa`, auto-updating service worker, static-host friendly.
- **Accessibility-minded UI:** focus handling in overlays, keyboard support and ARIA attributes.

## Tech stack

| Area     | Stack                                   |
| -------- | --------------------------------------- |
| UI       | React 19 + kitty design system          |
| Build    | Vite 6 + TypeScript 7                   |
| Routing  | wouter (Phase 3)                        |
| State    | zustand (UI/preferences) + Dexie (data) |
| Calendar | dayjs + `jalaliday`                     |
| Forms    | formik + yup                            |
| PWA      | `vite-plugin-pwa`                       |

## Development

The project uses [Bun](https://bun.sh) as its package manager.

```bash
bun install
bun run dev
```

The dev server runs at [http://localhost:9119](http://localhost:9119) and opens `/`.

Production build and local preview:

```bash
bun run build     # vite build (does not type-check)
bun run preview
```

Type-checking and tests:

```bash
bun run typecheck   # tsc --noEmit
bun test
```

## Routes

| Route                            | Description                                                                                         |
| -------------------------------- | --------------------------------------------------------------------------------------------------- |
| `/dashboard/calendar/:mode/:day` | Main calendar. `mode` is `day`, `week`, `month` or `schedule`; `day` is **Gregorian** `YYYY-MM-DD`. |
| `/dashboard/setting`             | Appearance and data settings.                                                                       |
| `*`                              | Redirects to today's day view.                                                                      |

## Data & storage

- A single IndexedDB database, **`TaskiDB`**, is defined in `src/utils/database/database.ts` with two tables: `tasks` and `category` (schema version 1).
- Tasks are indexed by `startTime`, `endTime` and `categoryId`. Calendar views run one range query, include multi-day tasks on every overlapping day, and group results in memory.
- Range reads are bounded to one year before the visible range; timed tasks longer than `MAX_TASK_SPAN` (one year) are rejected on save and import.
- Category titles are unique (checked in a transaction).
- Settings → Data exports every category and task to a versioned JSON file and imports a backup by atomically replacing the current `TaskiDB` contents; invalid or corrupt files are rejected before anything is cleared.
- On first run the database is seeded with sample categories and tasks. To reset, delete `TaskiDB` in DevTools → Application → IndexedDB.
- The previous `TodoDB` database is not migrated; delete it once in DevTools after upgrading. There is no local profile/login until sync/account exists.
- Task times are persisted as epoch milliseconds; conversions to/from the `Date`-based app model happen in `src/utils/database/task.ts`.
- UI reads use Dexie's `useLiveQuery`; writes go through helpers in `src/utils/database/*` so views update reactively.
- Theme hues live in `localStorage` (`taski-theme-hues`); dark mode stays in the `darkMode` cookie. Storage-blocked and upgrade events show a reload notice.

## Project structure

```
src/
├─ main.tsx                 # providers, jalaliday registration
├─ app_router.tsx           # routes
├─ pages/                   # calendar, settings
├─ components/
│  ├─ UI/                   # Label + anchored popup only
│  ├─ DateAndTimePicker/    # date + time popup
│  ├─ monthGrid/            # month grid (two titles + overflow)
│  ├─ timeGrid/             # day/week time grid
│  ├─ taskTooltip/          # shared task tooltip
│  ├─ datePicker/           # Jalali/Gregorian date picker
│  ├─ timePicker/           # time picker
│  ├─ dialogs/              # add / edit / show task dialogs (kitty Modal)
│  └─ schedule/             # monthly agenda view
├─ providers/               # layout, calendar, theme persistence, storage, errors
└─ utils/
   ├─ database/             # Dexie setup and CRUD helpers
   ├─ dataModels/           # task, category + reserved profile/event/reminder/user
   └─ calendar/             # calendar/date utilities
tests/                       # Bun tests (fake IndexedDB preload)
```

Components are folders containing a PascalCase `.tsx` file and a matching `.scss` file, imported for its side effect. Generic controls come from kitty; only `Label` and the anchored popup remain app-owned.

## Deployment

The app is static output and can be hosted anywhere. `vercel.json` rewrites every path to `/` so SPA routing works, and the PWA manifest sets `start_url` to `/dashboard`.

## Images

### App

![week mode](https://ik.imagekit.io/zdldazk95/taski/Group%2053_1nYZCZ-Bu.png?updatedAt=1710415741598)

![month mode](https://ik.imagekit.io/zdldazk95/taski/Group%2052_2aYYlriCr.png?updatedAt=1709930020800)

![schedule mode](https://ik.imagekit.io/zdldazk95/taski/Group%2051_lBciG3Gqm.png?updatedAt=1709930017495)

![add task modal](https://ik.imagekit.io/zdldazk95/taski/Group%2050_SzoGpROcy.png?updatedAt=1709930023132)

### Selected components

#### Time Picker

![Time Picker](https://ik.imagekit.io/zdldazk95/taski/Group%2034_U66OhutYD.png?updatedAt=1709930022612)

#### Date Picker

dark mode / light mode - day select / range select - persian / georgian calendar - accessabilty

![Date Picker](https://ik.imagekit.io/zdldazk95/taski/Group%2045_c_aHSXSvT.png?updatedAt=1709930021120)

today - day with task - month & year select - controled / uncontroled mode

![Date Picker - 2](https://ik.imagekit.io/zdldazk95/taski/Group%2046_w5LJdTidU.png?updatedAt=1709930021340)
