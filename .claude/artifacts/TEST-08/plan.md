# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What:** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Acceptance criteria (tracker description):**
> 1. The footer renders the version string on the landing page.
> 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component.
> 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
> 4. A component test asserts both paths: version present, and version absent.
>
> **Notes:** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.
>
> **Tracker comment (newest, overrides the description where they disagree):** the version must come from the backend at runtime via `GET /api/version`, not from `package.json` at build time; a frontend rebuilt against an older backend must show the backend's version. Record the loading and failure states explicitly, and say in the plan that this adds a backend dimension to a frontend-only item.

## Acceptance Criteria
<!-- The tracker comment overrides the description's criterion 2 (source) and adds the loading state; criteria below are the reconciled set. Mapping to the tracker's numbering: 1 -> 1, 2 -> 2 (re-sourced), 3 -> new (loading, demanded by the comment), 4 -> 3 (failure), 5 -> 4. -->
- [ ] 1. The landing page footer renders the backend's version, fetched at runtime from `GET /api/version`.
- [ ] 2. The version comes from a single declared source, the backend's package metadata served by `GET /api/version`: never a string typed into the component, and never the frontend's `package.json`.
- [ ] 3. Before the `/api/version` request resolves, the footer reads `Task Notes` with no version and no placeholder text.
- [ ] 4. When `/api/version` is unreachable, answers non-OK, returns a body without a non-empty `version` string, or reports the backend's `unknown` sentinel, the footer reads `Task Notes` with no version: never `undefined`, `null`, `unknown`, a dangling `v` or an empty gap.
- [ ] 5. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own." → Addressed by: criteria 1 and 2 now source the version from `GET /api/version` at runtime; `AppFooter.tsx` drops its `package.json` import and fetches through a new client `frontend/src/api/version.ts`. The comment's premise that the endpoint must be added is already met on main: TEST-05 (done) shipped `GET /api/version` in `backend/app/routers/version.py`, returning `{"version": ...}` read from `task-notes-backend` package metadata (`backend/app/services/version_service.py`), and CORS already allows `GET` from `http://localhost:5183` (`backend/app/main.py`, `backend/app/core/config.py`). So this plan reuses that endpoint and adds no backend file; adding a second one would duplicate TEST-05.
- Comment (tracker), consequence 1, loading state: "Decide and record what it shows before the fetch resolves" → Addressed by: **decision: while pending, the footer reads `Task Notes` (app name only, no version, no spinner, no `…`, no `loading` text)** and carries `data-version-state="loading"`. Reason: the footer is a landmark that should not jump between three texts; showing the name alone is the same visible answer as the failure state, so a fast backend produces one transition (`Task Notes` to `Task Notes v0.1.0`) and a down backend produces none. Criterion 3.
- Comment (tracker), consequence 1, failure state: "what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted." → Addressed by: **decision: neither blank nor `unknown`. On failure the footer still renders and reads `Task Notes`, with no version and no `v`**, and carries `data-version-state="unavailable"`. Blank was rejected because the footer also identifies the app (TEST-04) and that does not depend on the backend; `unknown` was rejected because the description's criterion 3 already forbids placeholder text in place of a version, and a literal `unknown` reads as a version string. The same answer applies to every failure mode: network error (backend down, CORS refused), non-OK status, a body without a non-empty string `version`, and the backend's own sentinel `unknown` (which `version_service.py` returns when package metadata is not installed). Criterion 4.
- Comment (tracker), consequence 2: "This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: said here and in `## Backend Plan`. The item is **no longer frontend-only in its dependency**: it now depends at runtime on the backend endpoint TEST-05 delivered, and its correctness depends on that endpoint's contract (`{"version": string}`, sentinel `unknown`). It is **still frontend-only in its diff**: no backend file is created or modified, because the endpoint the comment asks for already exists. The File Manifest therefore carries no `[B]` entry, by this decision and not by omission. The description's note "Touches no backend file, so it is genuinely parallel with TEST-07" remains true for the diff.
- Assumption (from the comment, recorded rather than blocked): the description's note that this item "modifies `LandingPage.tsx`" no longer holds. The fetch lives inside `AppFooter.tsx`, which `LandingPage.tsx` already renders unchanged, so `frontend/src/components/LandingPage.tsx` is **not** modified. `frontend/src/components/LandingPage.test.tsx` **is** modified, because its footer test asserts the frontend `package.json` version and would fail.
- Assumption: TEST-04's E2E spec and UAT artifacts assert that the footer version equals `frontend/package.json` (`0.0.0`), which the comment makes wrong (the backend reports `0.1.0`). They are updated in this item so the suite stays green and no artifact describes the old source; the footer-version assertions move to TEST-08's own spec.
- Assumption: the frontend's default API base URL (`http://localhost:8010`, overridable by `VITE_API_BASE_URL`) currently lives in `frontend/src/api/notes.ts`. A second client needs the same value, so it moves to one module `frontend/src/api/baseUrl.ts` that both clients import (`coding_standards.md` Section 5: one value, one source), rather than being copied.

## Plan Overview
Frontend change only in its diff, with a runtime dependency on the existing backend endpoint `GET /api/version` (TEST-05). A new API client module fetches and validates the backend version; `AppFooter` calls it on mount and renders one of three states (loading, resolved, unavailable). The base URL is extracted into a shared module. Tests: client unit tests, footer component tests for all three states, an updated landing page test, a new E2E spec for the resolved and unreachable paths, and TEST-04's spec and UAT artifacts moved off `frontend/package.json`.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL`, resolved from `import.meta.env.VITE_API_BASE_URL` with the documented default `http://localhost:8010`, moved verbatim from `notes.ts`.
  - `frontend/src/api/notes.ts` (modify): imports `API_BASE_URL` from `./baseUrl` instead of defining it; behaviour unchanged.
  - `frontend/src/api/version.ts` (new): `fetchBackendVersion(): Promise<string>`. Calls `${API_BASE_URL}/api/version`; throws on a non-OK response (`Loading the version failed: {status} {statusText}`, same shape as `notes.ts`), on a body whose `version` is not a non-empty string, and on the backend sentinel `unknown`; returns the version string otherwise. Network errors propagate as the rejection `fetch` produces.
  - `frontend/src/components/AppFooter.tsx` (modify): remove the `package.json` import. Hold `{ state: "loading" | "resolved" | "unavailable", version?: string }` in `useState`; in `useEffect` on mount call `fetchBackendVersion()` once, guarded by an `isMounted` flag as `LandingPage.tsx` already does. Render `Task Notes` always, and ` v{version}` only in the resolved state. Put `data-version-state` on the `<footer>`; keep `data-testid="app-footer"`, the `contentinfo` role and the existing `footerStyle`.
  - `frontend/src/components/LandingPage.tsx`: **not modified**.
- Routes: none.
- State management: local component state in `AppFooter` (`useState` and `useEffect`); no global store.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required. The endpoint the tracker comment asks for, `GET /api/version`, already exists from TEST-05 (`backend/app/routers/version.py`, `backend/app/services/version_service.py`, `backend/app/schemas/version.py`, registered in `backend/app/main.py`), reads the version from package metadata (`backend/pyproject.toml` `[project].version`, currently `0.1.0`), answers 200 without a database, and returns `{"version": "unknown"}` when metadata is missing. CORS already permits `GET` from the frontend origin. This item adds a runtime dependency on that endpoint and its contract, not a backend change.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05; consumed, not changed)
- Request: no body, no parameters
- Response: 200, `{"version": "0.1.0"}`. The value `"unknown"` is the backend's sentinel for unresolved package metadata, and the client treats it as unavailable.

## Technology Selection
- Version client `frontend/src/api/version.ts`: chose the native `fetch` API over adding an HTTP library (axios, ky), because `fetch` covers one GET and is what `notes.ts` already uses.
- Loading and failure state in `AppFooter`: chose React `useState` and `useEffect` over a data-fetching library (TanStack Query, SWR), because no such dependency is installed and one request on mount needs no cache.
- Shared base URL `frontend/src/api/baseUrl.ts`: no stdlib call, native platform feature or installed dependency covers it, so it is built here as a plain module holding the value `notes.ts` already defines.
- Unreachable-backend simulation in the E2E spec: chose Playwright's built-in `page.route` (installed) over a mock server or stopping the backend, because it fails one request deterministically and keeps specs parallel-safe.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: the single source of the API base URL (`VITE_API_BASE_URL` with default `http://localhost:8010`)
- [A] frontend/src/api/version.ts: `fetchBackendVersion()` client for `GET /api/version`, with response validation and the `unknown` sentinel check
- [A] frontend/src/api/version.test.ts: unit tests for the version client, `fetch` stubbed
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: browser spec for the resolved footer version and the unreachable-endpoint path
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: the artifact copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of defining it locally
- [A] frontend/src/components/AppFooter.tsx: drop the `package.json` import; fetch the backend version on mount; render loading, resolved and unavailable states
- [A] frontend/src/components/AppFooter.test.tsx: replace the `package.json` assertion with tests for all three states, `../api/version` mocked
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version`; footer test asserts the mocked backend version instead of `package.json`
- [D] e2e/tests/TEST-04_page_footer.spec.ts: stop reading `frontend/package.json`; footer tests assert the app name and landmark, version assertions move to TEST-08's spec
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: version step references the backend `GET /api/version` instead of `frontend/package.json`
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version comparison step reads `GET /api/version` instead of `frontend/package.json`

No dependency manifest changes, so no lockfile is listed. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure (`VITE_API_BASE_URL` keeps its existing meaning and default). `frontend/src/components/LandingPage.tsx` is deliberately absent.

## Testing Strategy
- Unit tests: the version client (OK response, non-OK response, malformed body, `unknown` sentinel, base URL) and `AppFooter` (loading, resolved, unavailable on rejection, unavailable on sentinel, backend value differs from `package.json`); `LandingPage` footer integration with the client mocked.
  - Directory: beside the code under `frontend/src/` (project convention, `project-standards.md` Layout); backend unit directory `backend/tests/unit/` unchanged
  - Naming: `version.test.ts`, `AppFooter.test.tsx`, `LandingPage.test.tsx`
- Integration tests: no new backend code, so no new integration test; the existing `backend/tests/integration/test_version_integration.py` (TEST-05) already covers the endpoint contract this item consumes and is cited below.
  - Directory: backend/tests/integration/
- E2E tests: the footer shows exactly the version the browser received from `GET /api/version`, and shows `Task Notes` with no version when that request is aborted (the feature's edge-case spec). TEST-04's spec is updated to stop asserting the frontend package version.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the unreachable-backend edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The landing page footer renders the backend's version, fetched at runtime from `GET /api/version` | E2E | `shows the version the backend reports at GET /api/version` | — |
| 2 | The version comes from a single declared source, the backend's package metadata via `GET /api/version`, never typed in and never the frontend `package.json` | Unit | `shows the backend version, not the frontend package version`, `returns the version the backend reported`, `test_get_version_returns_200_with_version_from_pyproject` | verifying it needs no navigation or interaction: it is a source-of-value property, proven by a mocked backend value that differs from `package.json` and by TEST-05's existing integration test of the endpoint's metadata source |
| 3 | Before the request resolves, the footer reads `Task Notes` with no version and no placeholder | Unit | `renders the app name without a version while the request is pending` | verifying it needs no navigation or interaction: the pending state is transient in a browser and only deterministic with a held promise in a component test |
| 4 | When `/api/version` fails in any way or reports `unknown`, the footer reads `Task Notes` with no version and no gap | Unit | `renders the app name without a version when the request fails`, `renders the app name without a version when the backend reports unknown`, `throws when the response is not OK`, `throws when the body carries no version string`, `throws when the backend reports the unknown sentinel` | verifying it needs no navigation or interaction: each failure mode is a client or render rule; the browser-level unreachable case is additionally exercised by the E2E edge spec `shows the app name without a version when /api/version is unreachable` |
| 5 | A component test asserts both paths: version present, and version absent | Unit | `renders the backend version once it resolves`, `renders the app name without a version when the request fails` | verifying it needs no navigation or interaction: the criterion is about the component tests themselves |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the backend version | `page.waitForResponse` on the `GET /api/version` response, read its JSON `version`, assert `app-footer` contains `Task Notes v{version}` and `data-version-state="resolved"` | Given the backend is running, When I open the landing page, Then the footer reads "Task Notes v" followed by the version `GET /api/version` returns |
| 2 | Single declared source | covered at Unit, see Criterion coverage | Given the frontend package version differs from the backend version, When I open the landing page, Then the footer shows the backend version |
| 3 | Loading state | covered at Unit, see Criterion coverage | Given the version request is slow, When the page first renders, Then the footer reads "Task Notes" with no version |
| 4 | Failure state | covered at Unit, see Criterion coverage; E2E edge spec aborts `**/api/version` with `page.route` and asserts footer text is exactly `Task Notes` with `data-version-state="unavailable"` | Given `/api/version` is unreachable, When I open the landing page, Then the footer reads "Task Notes" with no version, no "unknown" and no "undefined" |
| 5 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend unit suite, When it runs, Then the footer tests for version present and version absent pass |

## Manual verification plan
### Criterion 1: The landing page footer renders the backend's version, fetched at runtime from `GET /api/version`
Prerequisites: backend running on `http://localhost:8010` and frontend dev server on `http://localhost:5183` (per `docs/DEVELOPMENT.md`); browser DevTools available.
1. In a terminal run `curl -s http://localhost:8010/api/version` → it prints `{"version":"0.1.0"}` (at the time of writing; whatever value it prints is the expected value below).
2. Open `http://localhost:5183/` with DevTools open on the Network tab → the landing page shows the `Task Notes` heading and a footer at the bottom.
3. In the Network tab, filter on `version` → one `GET` request to `http://localhost:8010/api/version` with status 200.
4. Read the footer text → it reads `Task Notes v0.1.0`, the value from step 1.

### Criterion 2: The version comes from the backend, never typed in and never the frontend `package.json`
Prerequisites: same as criterion 1.
1. Open `frontend/package.json` and read `"version"` → `0.0.0`.
2. Open `backend/pyproject.toml` and read `[project] version` → `0.1.0`.
3. Open `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`, the backend's value, and not `v0.0.0`.
4. Open `frontend/src/components/AppFooter.tsx` → it has no `package.json` import and no version string literal.

### Criterion 3: Before the request resolves, the footer reads `Task Notes` with no version
Prerequisites: same as criterion 1.
1. In DevTools, Network tab, set throttling to `Slow 3G`.
2. Reload `http://localhost:5183/` and watch the footer while `GET /api/version` is still pending → the footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `loading` text.
3. Wait until the request completes → the footer changes to `Task Notes v0.1.0`.
4. Set throttling back to `No throttling`.

### Criterion 4: When `/api/version` fails or reports `unknown`, the footer reads `Task Notes` with no version
Prerequisites: same as criterion 1.
1. In DevTools, open the Network request blocking panel, add the pattern `*/api/version`, and enable blocking.
2. Reload `http://localhost:5183/` → the `GET /api/version` request shows as blocked.
3. Read the footer → it reads exactly `Task Notes`: no `v`, no `unknown`, no `undefined`, no `null`, and no trailing space or empty gap after the name.
4. In the Elements panel, select the `<footer>` element → it carries `data-version-state="unavailable"`.
5. Remove the blocking pattern and reload → the footer reads `Task Notes v0.1.0` again.
The `unknown` sentinel and malformed-body cases cannot be produced through the UI against a correctly installed backend; check them by the unit tests in criterion 5's step instead.

### Criterion 5: A component test asserts both paths
Prerequisites: frontend dependencies installed.
1. From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains a test titled `renders the backend version once it resolves` and one titled `renders the app name without a version when the request fails`.
