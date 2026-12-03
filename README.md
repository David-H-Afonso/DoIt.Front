# DoIt Frontend

[Español](README.es.md) · [API](https://github.com/David-H-Afonso/DoIt.Api) · [Changelog](CHANGELOG.md) · [Actions](https://github.com/David-H-Afonso/DoIt.Front/actions)

DoIt is a mobile-first web app for personal and shared household tasks, recurring routines, calendars and reminders. This repository contains the React, TypeScript and Vite frontend; DoIt API stores accounts, tasks and notification settings.

## Run locally

Use **Node.js 22.12 or later in the 22.x series**, **npm 10**, and a running [DoIt API](https://github.com/David-H-Afonso/DoIt.Api) **0.6.0 or later** for the task controls below.

```sh
git clone https://github.com/David-H-Afonso/DoIt.Front.git
cd DoIt.Front
npm ci --include=optional
npm run dev -- --host localhost
```

Open **http://localhost:5173** and sign in. The development server proxies `/api` to **http://localhost:5098**. An optional `VITE_API_URL` in `.env.local` sets the API origin (without `/api`); allow the web origin on the API if the browser connects to it directly. Keep credentials out of browser configuration.

## Build and test

```powershell
npm run build
npm run lint
npm run test
```

The build produces `dist/`. Start the dev server before `npm run cypress:run`; the focused specs are listed below. The published `ghcr.io/david-h-afonso/doit.front:latest` image serves the app through nginx. Put it on the API network with `doit-api:8080` reachable for same-origin `/api` requests.

## Notes

- Keep the app mobile-first.
- Use Vitest for unit/integration tests.
- Use Cypress for E2E tests.
- Keep visible text ready for i18n.

## Dependency installation

- Commit `package-lock.json` and use `npm ci --include=optional` for a clean, reproducible installation. Do not bypass the lockfile with
  `--package-lock=false`: fresh peer-dependency resolution can hit npm 10's Arborist `edgesOut` crash even when the locked installation works.
- If npm 11 reports missing `@parcel/watcher-*` variants, retry with npm 10, as used for the checked installation, before changing the lockfile.
- The lint/unit-test/build CI job and Docker build skip the unused Cypress browser download with `CYPRESS_INSTALL_BINARY=0`. This does not
  disable npm lifecycle scripts or skip Vitest tests. Local Cypress runs still need its browser binary (installed normally by `npm ci`, or with `npx cypress install`).

## Shared mobile-first workspace

- Every route, including login and account consent, shares self-hosted Inter variable typography, theme-derived paper surfaces, inset group
  headings and light separators. The font license is distributed at `/licenses/Inter-OFL.txt`; no external font service is called at runtime.
- `src/App.scss` composes the shared foundation, shell, pages and composer SCSS modules in `src/assets/styles/`. Task-specific inventory styles
  stay in `components/Tasks/TaskWorkspace.scss`; the shell must not change its appearance when navigating away from Tasks.
- Phones use a safe-area-aware bottom dock, 44px touch targets and 16px form inputs. Task/event sheets keep keyboard focus inside, prevent
  background scrolling and restore the trigger. Mobile navigation and snooze menus also close on Escape or an outside tap.
- The mobile calendar pairs its compact month with a selected-day agenda so long event names remain readable and editable. Calendar and
  Statistics are loaded on demand, with a localized loading state.

## Task and notification controls

- The Tasks view shows the effective push-alert state for the signed-in user, with **All / With alerts / No alerts** filters and counts.
- Tasks share a compact grouped worklist with aligned alert controls. Click a task name to edit it; **Filters** reveals zone, recurrence and sort
  controls without losing their current values when collapsed. Shared quick actions explicitly say they affect everyone.
- The circle at the left of each row completes its current occurrence; a checked circle can undo an authorized completion. Recurring tasks do
  not complete their next occurrence by accident. Future-only occurrences have a dashed control and an explicit early-completion label.
- Completed one-off tasks automatically move to **Archived**, matching the existing API behavior. Restore them with the success message's
  **Undo** or the checked control in Archived. Partial shared completions remain visibly partial until all required people have finished.
- **Select** changes the leading control to a square selection checkbox; it never completes tasks. Completion changes refresh the task,
  XP and Now, and failures leave the original state intact. Compact feedback appears at the bottom instead of covering status tabs.
- **Mute** disables all five notification events without opening or editing the task. **Select** supports up to 500 visible, owned tasks in one atomic request. Success messages include **Undo**, which restores each task's previous nullable overrides and lead time.
- Click a task's alert status to open its dedicated settings dialog. Switches show the effective values and whether they come from general settings. **Use general settings** restores inheritance; it is deliberately different from muting.
- Task overrides are shared by recipients of a House task, and only its creator can change them. Other users can inspect eligible task settings but cannot mute or select them. Tasks without applicable notification times and archived tasks are not labelled as actively notifying.
- These controls do not remove inbox activity or enable browser push permissions. Device activation remains in Profile.
- The API and frontend must be updated together: the view uses `GET /api/notifications/tasks` and atomic `PUT /api/notifications/tasks`. Existing individual endpoints remain supported; no database migration is required.

With Vite already running, run the isolated notification browser tests with:

```powershell
npm run cypress:run -- --spec cypress/e2e/task-notifications.cy.ts
npm run cypress:run -- --spec cypress/e2e/task-completion.cy.ts
npm run cypress:run -- --spec cypress/e2e/responsive-workspace.cy.ts
```

## Support and license

If the UI cannot connect, check `/api/health` on DoIt API and the browser's API origin. Report reproducible problems in [GitHub Issues](https://github.com/David-H-Afonso/DoIt.Front/issues). [MIT](LICENSE.md).
