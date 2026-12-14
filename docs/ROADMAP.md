# Taski roadmap

The React 19 / Vite 6 / TypeScript 7 / kitty migration is complete. Current invariants and working rules live in `AGENTS.md` and `.opencode/skills/taski/SKILL.md`; this file lists planned features and known limits.

## Feature roadmap

| Priority                   | Features                                                                                                                                                                     |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1 — data safety & core UX | undo delete via toast action, recurring tasks (`daily/weekly/monthly` + interval/until), category CRUD with reassignment, render search results and navigate to the task/day |
| P2 — reminders & PWA       | per-task reminders + foreground Notification API, install/update prompts, offline fallback page, quick-add FAB                                                               |
| P3 — calendar polish       | drag/drop + resize, current-time indicator and overlap columns, fa/en i18n + RTL, Jalali/Gregorian toggle, keyboard shortcuts/a11y audit                                     |
| P4a — events & export      | separate `EventModel`, ICS import/export                                                                                                                                     |
| P4b — sync/account         | stable UUIDs, `account` table (uid, name, email, avatar, timestamps), backend, auth. Normalize the reserved event/reminder/user models first                                 |

## Risks / open items

- kitty is pinned to a `main` commit (`726b301`); bumping needs a kitty push + reinstall. A clean git install needs network; use the tarball fallback (`bun pm pack` in kitty → `file:./vendor/kitty-<version>.tgz`) for offline installs.
- The anchored popup is app-owned but uses kitty `AppLayer` and portals into `#theme-provider`; keep that behavior when touching overlays.
- `weekStartsOn` is not in the preferences store; it needs custom week-start math before the toggle is useful.
- There is no profile/login until P4b.
- Storage tests use `fake-indexeddb`; test a real browser DB before release.
- Overlapping timed tasks share one column, and cross-day blocks are clipped at midnight. Both are intentional until the P3 timeline work.
- There are no automated DOM/layout tests; grid or scroll changes need a browser check.
- The GitHub Pages demo lives under `/taski/`; anything hardcoding a root-relative asset path breaks only that deploy, so check both hosts after asset changes.
