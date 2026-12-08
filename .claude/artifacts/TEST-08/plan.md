# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What:** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Acceptance criteria (as written in the description):**
> 1. The footer renders the version string on the landing page.
> 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component.
> 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
> 4. A component test asserts both paths: version present, and version absent.
>
> **Notes:** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.

The newest tracker comment corrects criterion 2 and frames the item differently (see `## Re-Plan Feedback`). The comment overrides the description where the two disagree, so the criteria below are the amended ones.

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. (Amended by the tracker comment) The version comes from the backend at runtime, from `GET /api/version`, and never from `frontend/package.json` at build time or a string typed into the component: a frontend rebuilt against an older backend shows the backend's version, not its own.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap. The loading state (before the fetch resolves) and the failure state (`/api/version` unreachable, non-OK, or malformed) are decided and recorded: both render `Task Notes` alone, with no version segment, no placeholder and no `unknown` text.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. [...] The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: (a) criterion 2 is amended: the footer fetches `GET /api/version` at runtime through a new client module and no longer imports `frontend/package.json`; (b) the endpoint already exists on `main` today (TEST-05: `backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`, registered in `backend/app/main.py`, returning `{"version": "<backend/pyproject.toml [project].version>"}` from package metadata), so the backend change the comment asks for is already delivered and this plan adds **no backend file**. Stated explicitly here and in `## Backend Plan` as the comment asked: the item is no longer frontend-only in behaviour (it now depends at runtime on a backend endpoint and on that endpoint being reachable through CORS, which `main.py` already allows for `GET` from `settings.cors_origins`), but it is still frontend-only in its diff; (c) loading and failure states are decided in criterion 3 and in `## Frontend Plan`: both render `Task Notes` with no version segment. Not blank (the app name always shows, so the footer is never an empty box) and not `unknown` (the frontend never invents a version string it did not receive). The two states are deliberately identical: the footer only ever claims a version the backend actually reported.
- Assumption (recorded, not blocking): the backend's own sentinel. `version_service.get_app_version()` returns the literal `unknown` when the distribution metadata is not installed. The frontend renders whatever non-empty string the backend reports, verbatim, so in that misconfigured backend the footer reads `Task Notes vunknown`. That is the backend's answer, not a frontend default, and filtering it would couple the frontend to a backend constant; no criterion asks for it. A response whose `version` is missing, not a string, or empty is treated as unresolved (failure state).
- Assumption (recorded, not blocking): no retry and no polling. The footer fetches once on mount; a failed fetch stays in the failure state until reload. Retry would be gold plating for a display-only string (`user_story_alignment.md` Section 3).
- Description note "It modifies `LandingPage.tsx`" → not acted on: the fetch lives inside `AppFooter.tsx`, so `LandingPage.tsx` is unchanged; only its test changes (its footer assertion read `package.json`). This also keeps this item off the file BUG-04 edits.
- Description note "Touches no backend file" → still true of the diff (see (b) above); no longer true of runtime behaviour, which is stated rather than hidden.
- Dispatch note: a previous implementation (PR #25, later #1353) was reset off `main` by #1359. Checked against `main` at `cea85733`: `GET /api/version` exists (TEST-05), and `AppFooter.tsx` still imports `version` from `../../package.json` (TEST-04's version), so nothing of the earlier TEST-08 build is on main and every entry below is still work to do.

## Plan Overview
Switch the landing-page footer's version source from the frontend bundle (`frontend/package.json`, imported at build time) to the backend at runtime (`GET /api/version`, which TEST-05 already serves). Frontend-only diff:
- a new typed client `frontend/src/api/version.ts` (`getBackendVersion()`), with the API base URL moved to one shared module `frontend/src/api/baseUrl.ts` that both clients import (one value, one source);
- `AppFooter.tsx` fetches the version once on mount and renders `Task Notes v{version}` when resolved, `Task Notes` alone while loading or after a failure;
- tests: client unit tests, component tests for present and absent paths, an updated LandingPage test, a new TEST-08 E2E spec (real backend, and an aborted `/api/version`), and TEST-04's E2E spec and UAT docs updated because they assert the `frontend/package.json` version this item removes from the footer.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim out of `notes.ts`, so both clients resolve the backend the same way.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./baseUrl` instead of declaring it; behaviour unchanged (its existing tests, including the `VITE_API_BASE_URL` override test, must still pass untouched).
  - `frontend/src/api/version.ts` (new): `export async function getBackendVersion(): Promise<string>` calls `fetch(`${API_BASE_URL}/api/version`)`; throws `Loading the version failed: {status} {statusText}` on a non-OK response (same shape as `notes.ts`'s `requestFailed`); validates the body and throws `Unexpected version response` unless `typeof body.version === "string"` and `body.version.trim() !== ""`; returns `body.version`. Type `VersionResponse = { version: string }`. A network error propagates as the rejected fetch.
  - `frontend/src/components/AppFooter.tsx` (modify): remove the `package.json` import. `const [version, setVersion] = useState<string | null>(null)`; a `useEffect` with an `isMounted` guard (same pattern as `LandingPage.tsx`) calls `getBackendVersion()` once, sets the value on success, and leaves it `null` on any rejection (comment says why: the footer never claims a version it did not receive). Render `<footer data-testid="app-footer">Task Notes{version !== null && <span data-testid="app-footer-version"> v{version}</span>}</footer>`: the leading space lives inside the span, so the absent path renders `Task Notes` with no trailing gap. Keep `footerStyle` and the contentinfo landmark unchanged.
- Routes: none.
- State management: local component state in `AppFooter` (`string | null`, `null` = loading or failed; the two states render identically by decision, so no separate status enum).
- Design reference notes: AI freestyle (Design Reference mode NONE); keep TEST-04's existing footer style values unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem.

## Backend Plan
No backend changes required.

The tracker comment asks for a `GET /api/version` endpoint returning the backend's version. It already exists on `main` (TEST-05): `backend/app/routers/version.py` serves `GET /api/version` with `{"version": "<[project].version of backend/pyproject.toml, read from package metadata>"}`, registered in `backend/app/main.py`, covered by `backend/tests/integration/test_version_integration.py`, and reachable cross-origin because the CORS middleware already allows `GET` from `settings.cors_origins`. This item therefore adds a runtime dependency on the backend, not a backend diff; no `[B]` entry appears in the File Manifest, by design.

## API Integration Plan
No external API integration.

## API Contract
Existing internal endpoint, consumed unchanged:
- Method: GET
- URL: `/api/version` (on `API_BASE_URL`, default `http://localhost:8010`, overridable with `VITE_API_BASE_URL`)
- Request: no body, no parameters
- Response: 200, `{"version": "0.1.0"}` (the value is `backend/pyproject.toml` `[project].version`; the backend returns the literal `unknown` only when its package metadata is not installed). `405` on non-GET. Frontend treats any non-OK status, network error, or a body without a non-empty string `version` as unresolved.

## Technology Selection
- Version client (`frontend/src/api/version.ts`): chose the platform `fetch` (as `notes.ts` already uses) over adding axios or a data-fetching library, because one GET with a status check and a shape check is a few lines.
- Loading and failure state in `AppFooter`: chose React's built-in `useState` and `useEffect` over a data-fetching library (none is installed; react-query or SWR would be a new dependency for one request).
- Shared base URL (`frontend/src/api/baseUrl.ts`): chose moving the existing constant out of `notes.ts` into a tiny module over duplicating it in `version.ts`, because two copies of a deployment-dependent value is the drift `coding_standards.md` Section 5 forbids; no library involved.
- Backend version source in the E2E spec: chose `node:fs` plus a one-line regex on `backend/pyproject.toml` over adding a TOML parser dependency to the root package, because only one `version = "..."` line is read.
- No new dependency at all, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: the single `API_BASE_URL` constant (env override, documented default), moved out of `notes.ts`
- [A] frontend/src/api/version.ts: typed client `getBackendVersion()` for `GET /api/version`, with non-OK and response-shape errors
- [A] frontend/src/api/version.test.ts: Vitest unit tests for the version client with `fetch` stubbed (default URL, non-OK, malformed body)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: Playwright spec, the footer shows the backend's version against the real backend, and shows only the app name when `/api/version` is aborted
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios, one per criterion plus the unreachable-backend edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/TEST-08/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of declaring it; no behaviour change
- [A] frontend/src/components/AppFooter.tsx: drop the `package.json` import; fetch the backend version on mount; render the version span only when resolved
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; replace the package.json assertion with present, pending, failed and backend-not-frontend tests; keep the name and landmark tests
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` and assert the footer shows the mocked backend version instead of the `package.json` version
- [D] e2e/tests/TEST-04_page_footer.spec.ts: read the expected version from `backend/pyproject.toml` instead of `frontend/package.json` (the footer no longer shows the frontend version, so these assertions would fail)
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: the step naming `frontend/package.json` as the version source now names the backend's `GET /api/version`
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: same correction of the version source in the manual steps

No lockfile changes: this item adds no dependency to `frontend/package.json`, `backend/pyproject.toml` or the root `package.json`.
No `README.md` or `docs/DEVELOPMENT.md` change: the project structure, run configuration, dependencies and test infrastructure are unchanged (`VITE_API_BASE_URL` already exists and is already used by the notes client).
No backend file: `GET /api/version` already exists on main (TEST-05), see `## Backend Plan`.

## Testing Strategy
- Unit tests (Vitest, frontend): the version client (`frontend/src/api/version.test.ts`, `fetch` stubbed as in `notes.test.ts`): happy path on the default base URL, non-OK status, malformed body. The footer component (`AppFooter.test.tsx`, `../api/version` mocked with `vi.mock`): version present, pending, rejected, and backend version shown rather than the frontend package version. `LandingPage.test.tsx` mocks `../api/version` too, so no test performs a real fetch.
  - Directory: `frontend/src/` (sibling `.test.ts` / `.test.tsx`, per project standards)
  - Naming: `{module}.test.ts(x)`
- Integration tests: no new backend integration test, because no backend code changes; the endpoint this item consumes stays covered by `backend/tests/integration/test_version_integration.py` (TEST-05), which must keep passing.
  - Directory: `backend/tests/integration/`
- E2E tests: one new spec, two tests: the real backend's version appears in the landing-page footer (the browser-only path: CORS and the base URL fail only in a browser), and an aborted `/api/version` route (`page.route` then `route.abort()`) leaves the footer reading exactly `Task Notes` (the edge-case spec). The TEST-04 spec is updated to expect the backend version.
  - Directory: `e2e/tests/`
  - File: `e2e/tests/TEST-08_footer_app_version.spec.ts`
- UAT scenarios: one scenario per criterion plus the unreachable-backend edge case.
  - Directory: `e2e/uat/scenarios/`

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version from backend/pyproject.toml in the landing-page footer` | — |
| 2 | The version comes from the backend at runtime (`GET /api/version`), never from `frontend/package.json` or a typed string | Unit | `shows the backend version rather than the frontend package version`, `returns the version the backend sent, from the default base URL` | verifying it needs no navigation or interaction: it is the component's data source and the client's URL, asserted with the client mocked to a value different from `frontend/package.json` and with `fetch` stubbed; the real wiring is additionally exercised by criterion 1's E2E test |
| 3 | When the version cannot be resolved the footer renders `Task Notes` alone (loading and failure states), never `undefined`, `null`, `unknown` or a gap | Unit | `renders only the app name while the version request is pending`, `renders only the app name when the version request fails`, `throws when the response carries no version string` | verifying it needs no navigation or interaction: it is the component's render branch for an unresolved value, driven by a mocked client; the browser edge case is also run by the E2E spec's second test |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version reported by the backend`, `renders only the app name when the version request fails` | the criterion itself names a component test, which is the unit tier |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Go to `/`, read `[project].version` from `backend/pyproject.toml`, assert `app-footer` has text `Task Notes v{that version}` | Given the backend and frontend are running, When I open the landing page, Then the footer reads "Task Notes v0.1.0" |
| 2 | Version comes from the backend at runtime | covered at Unit, see Criterion coverage (E2E test 1 also shows the backend's 0.1.0, not the frontend's 0.0.0) | Given the backend reports 0.1.0 and frontend/package.json says 0.0.0, When I open the landing page, Then the footer shows 0.1.0 |
| 3 | Unresolved version renders the name alone | covered at Unit, see Criterion coverage; E2E edge-case test aborts `**/api/version` and asserts the footer text is exactly `Task Notes` | Given the backend is stopped, When I open the landing page, Then the footer reads "Task Notes" with no version, "undefined", "null" or "unknown" |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run AppFooter.test.tsx, Then the present and absent tests pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: the backend running on `http://localhost:8010` (`uv run --directory backend uvicorn app.main:app --port 8010`, with `CORS_ORIGINS` including `http://localhost:5183`) and the frontend dev server on `http://localhost:5183` (`npm --prefix frontend run dev`).
1. Open `backend/pyproject.toml` and note the `version = ` line under `[project]` → it reads `0.1.0` today.
2. In a browser, open `http://localhost:5183/` → the landing page shows the "Task Notes" heading and, at the bottom, the footer.
3. Read the footer → it reads exactly `Task Notes v0.1.0`, the value from step 1.

### Criterion 2: The version comes from the backend at runtime, not from frontend/package.json
Prerequisites: as for Criterion 1.
1. Open `frontend/package.json` and note its `"version"` → `0.0.0`, which differs from the backend's `0.1.0`.
2. Open `http://localhost:8010/api/version` in the browser → the JSON body is `{"version":"0.1.0"}`.
3. Open `http://localhost:5183/` and read the footer → `Task Notes v0.1.0`, the backend's value, not `v0.0.0`.
4. Open the browser devtools Network tab and reload `http://localhost:5183/` → one `GET` request to `http://localhost:8010/api/version` with status 200 appears.
5. Optional, the partial-deploy check: stop the backend, change `version = "0.1.0"` to `version = "0.1.1"` in `backend/pyproject.toml`, run `uv sync --directory backend`, restart the backend, and reload `http://localhost:5183/` without restarting or rebuilding the frontend → the footer reads `Task Notes v0.1.1`. Revert the version change afterwards.

### Criterion 3: An unresolved version renders the app name alone
Prerequisites: the frontend dev server on `http://localhost:5183`; the backend stopped (nothing listening on port 8010).
1. Open `http://localhost:5183/` → the page loads and the footer is visible.
2. Read the footer → it reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing space or empty box after the name.
3. In devtools, inspect the footer element → it has no `app-footer-version` child element.
4. Start the backend again and reload the page → the footer reads `Task Notes v0.1.0` (the loading state before the response arrives is also `Task Notes` alone, so the version simply appears).

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains a test named `renders the version reported by the backend` (version present) and one named `renders only the app name when the version request fails` (version absent), and no import of `package.json`.
