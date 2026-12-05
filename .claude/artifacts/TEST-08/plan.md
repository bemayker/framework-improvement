# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> ## What
>
> The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> ## Acceptance criteria
>
> 1. The footer renders the version string on the landing page.
> 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component.
> 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
> 4. A component test asserts both paths: version present, and version absent.
>
> ## Notes
>
> Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.

## Acceptance Criteria
<!-- Criteria 2 and 3 are amended by the newer tracker comment (it overrides the description where they disagree); see Re-Plan Feedback. -->
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, the backend's `GET /api/version` fetched at runtime, never from `frontend/package.json` and never a string typed into the component; a frontend rebuilt against an older backend shows the backend's version. (amended by tracker comment)
- [ ] 3. When the version cannot be resolved (request still pending, `/api/version` unreachable or non-OK, or the backend reports its `unknown` sentinel), the footer renders without it rather than showing `undefined`, `null`, `unknown` or an empty gap. (loading and failure states made explicit per tracker comment)
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. ..." → Addressed by: criterion 2 is rewritten to the backend source; the footer fetches `GET /api/version` through a new client `frontend/src/api/version.ts`, and the `package.json` import is removed from `AppFooter.tsx`. **On "Add a GET /api/version endpoint": not acted on as new backend code, because that endpoint already exists on main** (`backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`, registered in `backend/app/main.py`, delivered by TEST-05; it returns `{"version": "<backend/pyproject.toml version>"}`, currently `0.1.0`). Re-adding it would duplicate TEST-05. So, said plainly as the comment asks: the comment turns this into a full-stack item in behaviour (the footer now depends on the backend at runtime), but **this plan modifies no backend file**; the File Manifest is frontend, E2E and UAT files only.
- Comment (tracker), loading state decision → Addressed by: **before the fetch resolves, the footer renders `Task Notes` alone** (no version, no `v`, no placeholder text, no spinner), so the footer never collapses to blank and never flashes `unknown`. Recorded choice, not a default.
- Comment (tracker), failure state decision → Addressed by: **when `/api/version` is unreachable, answers non-OK, returns a body without a non-empty string `version`, or returns the backend's `unknown` sentinel (`version_service.UNKNOWN_VERSION`), the footer renders `Task Notes` alone.** Chosen over rendering `unknown` because original criterion 3 requires the footer to render without the version rather than show a placeholder, and the comment's distinction (blank vs `unknown`) is resolved as neither: the app name stays, the version is omitted. Assumption: the sentinel string `unknown` is treated as unresolved on the frontend; if the stakeholder prefers `Task Notes vunknown`-style visibility, that is a one-line change in `AppFooter.tsx`.
- Comment (tracker), "This adds a backend change to what the description frames as a frontend-only item. Say so in the plan" → Addressed by: the runtime dependency on the backend is stated in Plan Overview and Backend Plan; no backend file changes because the endpoint already exists (above). The description's note "It modifies `LandingPage.tsx`" is also not followed: the fetch lives in `AppFooter.tsx`, so `LandingPage.tsx` stays untouched (only its test changes), which keeps this item off the file BUG-04 and TEST-10 will edit.
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 ... Code revert pending ... Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Not acted on as a plan change: it is operator state from measured run 3. In this run the equivalent revert is reset commit 9246572f (#1203), already on main, and the plan is written against main at that commit (`AppFooter.tsx` still imports `version` from `package.json`; TEST-04's spec and `LandingPage.test.tsx` assert the frontend package version). Consequence taken from it: TEST-04's footer assertions are exactly what this change breaks, so they are updated here (File Manifest).
- Merged since the last plan: n/a (fresh plan on base 9246572f; any earlier TEST-08 code is gone from main).

## Plan Overview
Frontend change with a new runtime dependency on the existing backend endpoint `GET /api/version` (TEST-05). `AppFooter` stops importing `version` from `frontend/package.json` and instead fetches the backend version on mount through a new API client `frontend/src/api/version.ts`. The footer has three states: loading and failure both render `Task Notes`; success renders `Task Notes v{version}`. The API base URL resolution currently private to `frontend/src/api/notes.ts` moves to `frontend/src/api/baseUrl.ts` so both clients share one source (`coding_standards.md` Section 5, one value one source). TEST-04's tests that assert the frontend `package.json` version (frontend `0.0.0`, backend `0.1.0`, so they will diverge) are re-pointed at the backend version. No backend file changes; concurrent TEST-09 adds a `commit` field to the same response, so the client reads only `version` and ignores extra fields.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL`, the `VITE_API_BASE_URL ?? "http://localhost:8010"` resolution moved verbatim from `notes.ts`.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./baseUrl` instead of defining it; behaviour unchanged.
  - `frontend/src/api/version.ts` (new): `fetchBackendVersion(): Promise<string | null>`. `fetch(`${API_BASE_URL}/api/version`)`; non-OK throws `Error("Loading the version failed: {status} {statusText}")` like `notes.ts`; on OK, returns `body.version` when it is a non-empty string other than `"unknown"`, else `null`. Extra fields (TEST-09's `commit`) are ignored.
  - `frontend/src/components/AppFooter.tsx` (modify): remove the `package.json` import; `useState<string | null>(null)` plus a mount `useEffect` calling `fetchBackendVersion()` with the same `isMounted` guard `LandingPage.tsx` uses; `.catch` leaves the version `null`. Render `Task Notes` and, only when the version is a string, ` v{version}` inside a `<span data-testid="app-footer-version">`. Keep `data-testid="app-footer"`, the `<footer>` landmark and `footerStyle` unchanged.
  - `frontend/src/components/LandingPage.tsx`: not modified.
- Routes: none.
- State management: local component state in `AppFooter` (useState + useEffect); no global store.
- Design reference notes: AI freestyle (Design Reference mode NONE). Keep the existing footer values unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem. Loading and failure states render the same text style with the version span absent.

## Backend Plan
No backend changes required. `GET /api/version` already exists on main (TEST-05: `backend/app/routers/version.py`, `backend/app/services/version_service.py`, `backend/app/schemas/version.py`, registered in `backend/app/main.py`), returns `{"version": "0.1.0"}` from `backend/pyproject.toml` metadata, answers without a database, and is reachable from the browser origin `http://localhost:5183` through the existing CORS middleware (GET allowed). The footer's runtime dependency on it is the only backend-facing aspect of this item.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (existing, TEST-05; consumed, not changed)
- Request: no body, no parameters
- Response: 200 `{"version": "0.1.0"}`; TEST-09 (planned in parallel) may add `"commit": "..."`, which this client ignores. The backend sentinel `{"version": "unknown"}` is treated as unresolved.

## Technology Selection
- Version API client (`frontend/src/api/version.ts`): chose the browser-native `fetch`, as `notes.ts` already does, over adding an HTTP library (axios, ky), because one GET needs nothing fetch lacks.
- Footer loading and failure state: chose React's built-in `useState` and `useEffect` over a data-fetching dependency (TanStack Query, SWR), because one fetch on mount with a null fallback is a few lines.
- Shared base URL module (`frontend/src/api/baseUrl.ts`): no stdlib call, native platform feature or installed dependency covers it; it is the existing `import.meta.env` resolution moved, so it is built here.
- Backend version in E2E specs: chose `node:fs` plus a regular expression over `backend/pyproject.toml`'s `version = "..."` line over adding a TOML parser dependency, because one line is read.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: single source of the API base URL shared by the notes and version clients
- [A] frontend/src/api/version.ts: `fetchBackendVersion` client for GET /api/version
- [A] frontend/src/api/version.test.ts: unit tests for the version client (URL, OK, non-OK, unknown sentinel, missing field, extra field)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: footer shows the backend version, and only the app name when /api/version is unreachable
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script
- [G] .claude/artifacts/TEST-08/uat_script.md: UAT script copy written by build-feature Section 14 step 3

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of defining it
- [A] frontend/src/components/AppFooter.tsx: drop the package.json import; fetch the backend version on mount; loading and failure render the app name only
- [A] frontend/src/components/AppFooter.test.tsx: replace the package.json assertion with present, absent, loading and unknown-sentinel cases against a mocked version client
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version`; footer assertion uses the mocked backend version instead of package.json
- [D] e2e/tests/TEST-04_page_footer.spec.ts: read the expected version from backend/pyproject.toml instead of frontend/package.json
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: version step now names backend/pyproject.toml via GET /api/version
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version comparison step now names backend/pyproject.toml
No dependency is added, so no lockfile changes. Neither README.md nor docs/DEVELOPMENT.md needs an edit: no project structure, run configuration, dependency or test infrastructure change. No backend file is in this manifest.

## Testing Strategy
- Unit tests: version client (`version.test.ts`, fetch stubbed as in `notes.test.ts`); `AppFooter` states with `../api/version` mocked; `LandingPage` with the version client mocked; existing `notes.test.ts` must keep passing unchanged after the base URL move.
  - Directory: beside each module under frontend/src/ (Vitest, project convention)
  - Naming: {Module}.test.ts(x)
- Integration tests: no new test; the backend endpoint is unchanged and already covered by `backend/tests/integration/test_version_integration.py`.
  - Directory: backend/tests/integration/
- E2E tests: footer shows the backend version on the landing page; edge case: `page.route("**/api/version", route => route.abort())` leaves the footer reading exactly `Task Notes` with no `undefined`, `null` or `unknown`. TEST-04's spec re-pointed to the backend version.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the unreachable-backend edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version in the landing page footer` | — |
| 2 | Version comes from the backend's GET /api/version at runtime, never package.json or a literal | Unit | `renders the version the backend reports, not the frontend package version`, `requests GET /api/version from the configured base URL`, `test_get_version_returns_200_with_version_from_pyproject` | verifying it needs no navigation or interaction: it is which source the client and component read, provable with a mocked response distinct from package.json |
| 3 | When the version cannot be resolved the footer renders without it | Unit | `renders only the app name while the version is loading`, `renders only the app name when the version request fails`, `renders only the app name when the backend reports an unknown version`, `returns null when the backend reports the unknown sentinel` | verifying it needs no navigation or interaction: it is component state rendering; the E2E edge spec `shows only the app name when /api/version is unreachable` adds browser confirmation |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version the backend reports, not the frontend package version`, `renders only the app name when the version request fails` | the criterion itself names a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version | goto `/`, `getByTestId("app-footer")` contains `Task Notes v` plus the version read from backend/pyproject.toml | Given the stack runs, When I open the landing page, Then the footer reads Task Notes v0.1.0 |
| 2 | Version comes from the backend at runtime | covered at Unit, see Criterion coverage | Given the backend reports 0.1.0 and frontend/package.json says 0.0.0, When I open the page, Then the footer shows 0.1.0 |
| 3 | Unresolvable version renders without it | edge spec aborts `**/api/version`; footer text equals `Task Notes` | Given the backend is stopped, When I open the page, Then the footer reads Task Notes with no version, undefined, null or unknown |
| 4 | Component test covers both paths | covered at Unit, see Criterion coverage | Given the frontend tests, When I run them, Then they pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: the stack is running with `docker compose up -d` from the repository root (backend on port 8010, frontend on port 5183).
1. Open `http://localhost:8010/api/version` in a browser tab → the JSON shows `"version": "0.1.0"` (or whatever `version =` reads in `backend/pyproject.toml`).
2. Open `http://localhost:5183/` → the landing page shows the `Task Notes` heading.
3. Scroll to the bottom of the page and read the footer → it reads `Task Notes v0.1.0`, matching step 1.

### Criterion 2: The version comes from the backend's GET /api/version at runtime
Prerequisites: as Criterion 1.
1. Open `frontend/package.json` → its `version` field reads `0.0.0`.
2. Open `http://localhost:5183/` and read the footer → it reads `Task Notes v0.1.0`, the backend's version, not `0.0.0`.
3. Open the browser developer tools Network tab and reload the page → a GET request to `http://localhost:8010/api/version` appears with status 200, and its response `version` equals the number in the footer.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: as Criterion 1.
1. Run `docker compose stop backend` from the repository root → the command reports the backend container stopped.
2. Reload `http://localhost:5183/` → the page loads; the footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `null`, no `unknown` and no blank footer.
3. In the Network tab, the request to `/api/version` shows as failed.
4. Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers, then reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Read `frontend/src/components/AppFooter.test.tsx` → it contains a test asserting the footer shows a mocked backend version and a test asserting the footer shows only `Task Notes` when the version request fails.

## Scope changes

- 2026-12-05 The tracker comment's instruction to add a GET /api/version endpoint is not built as new backend code: backend/app/routers/version.py, backend/app/services/version_service.py and backend/app/schemas/version.py already serve it on main (TEST-05), so no backend file is in the manifest and the item's backend aspect is a runtime dependency of frontend/src/components/AppFooter.tsx through the new frontend/src/api/version.ts. Reason: re-adding the endpoint would duplicate TEST-05, and the comment's requirement (the footer shows the backend's version at runtime) is met by consuming it.
- 2026-12-05 Criterion 3 is read to cover three unresolved cases, all rendering the app name alone in frontend/src/components/AppFooter.tsx: the request still pending, /api/version unreachable or non-OK, and the backend's own "unknown" sentinel filtered to null in frontend/src/api/version.ts. Reason: the comment asks for the loading and failure choice to be recorded, not defaulted; criterion 3 forbids a placeholder in place of the version, so neither a blank footer nor a footer reading unknown is shown, and showing the sentinel instead is a one-line change if preferred.
- 2026-12-05 Three changes beyond the description's file list: the API base URL moves from frontend/src/api/notes.ts into the new frontend/src/api/baseUrl.ts; TEST-04's e2e/tests/TEST-04_page_footer.spec.ts, e2e/uat/scenarios/TEST-04_page_footer.feature, e2e/uat/scripts/TEST-04_page_footer_uat_script.md and frontend/src/components/LandingPage.test.tsx are re-pointed from the frontend package version to the backend version; and frontend/src/components/LandingPage.tsx is not modified although the description says it would be. Reason: two clients need one source for the base URL, the TEST-04 assertions compare against frontend/package.json (0.0.0) and fail once the footer shows the backend's 0.1.0, and the fetch lives in the footer component so the page needs no edit.
