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
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, never a string typed into the component. Amended by the tracker comment: that source is the backend, read at runtime from `GET /api/version`, not the frontend `package.json` at build time.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.
- [ ] 5. (from the tracker comment) `GET /api/version` returns the backend's version and the footer fetches it, so a frontend rebuilt against an older backend shows the backend's version, not its own.
- [ ] 6. (from the tracker comment) The footer's loading state and failure state are decided and recorded: what it shows before the fetch resolves, and what it shows when `/api/version` is unreachable.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own." → Addressed by: criterion 2 amended and criterion 5 added. The footer drops its `import { version } from "../../package.json"` and fetches `GET /api/version` at mount through a new client module `frontend/src/api/version.ts`. The endpoint already exists on `main`: TEST-05 (a declared dependency of this item, complete) added `backend/app/routers/version.py`, `backend/app/services/version_service.py` and `backend/app/schemas/version.py`, which answer `{"version": "<[project].version of backend/pyproject.toml>"}` (currently `0.1.0`, while `frontend/package.json` says `0.0.0`). Assumption recorded: the comment asks for the endpoint to exist and return the backend's version, not for a second one, so this plan reuses TEST-05's endpoint unchanged rather than adding a duplicate route.
- Comment (tracker): "The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted." → Addressed by: criterion 6 and this decision. **Loading:** the footer renders the app name alone, `Task Notes`, with no version, no `v` prefix and no placeholder text; the version is appended in place when the fetch resolves. **Failure** (network error, CORS failure, non-2xx, a body without a string `version`, or the backend's own `unknown` sentinel from `version_service.UNKNOWN_VERSION`): the footer renders `Task Notes` alone, exactly as in the loading state. It is never blank and never reads `unknown`, `undefined` or `null`. Reason: criterion 3 already requires the footer to render without the version when it cannot be resolved, and a footer that says `unknown` would show a value the user cannot act on; showing the app name keeps the footer landmark present (TEST-04's contract) while honestly carrying no version. Loading and failure are deliberately indistinguishable on screen: no spinner or retry is added (no gold plating, `user_story_alignment.md` Section 3).
- Comment (tracker): "This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: stated here and in `## Backend Plan`. The item is no longer frontend-only in behaviour: it now depends at runtime on a backend endpoint and on the backend's CORS allowing the frontend origin for `GET` (it does: `backend/app/main.py` allows `GET` and `backend/app/core/config.py` defaults `CORS_ORIGINS` to `http://localhost:5183`). But it requires **no backend file change**, because TEST-05 already shipped the endpoint, so no `[B]` entry appears in the manifest. The description's claim that the item "touches no backend file" stays literally true; its claim that it is parallel with backend items is weakened only in the runtime sense above.
- Map scheduling note (not a comment, recorded because the dispatch asked): `frontend/src/components/LandingPage.tsx` is **not** modified by this plan. The footer fetches its own version, so `LandingPage.tsx` keeps rendering `<AppFooter />` unchanged; the description's note that this item modifies `LandingPage.tsx` no longer holds. Its test file `frontend/src/components/LandingPage.test.tsx` is modified (see File Manifest).

## Plan Overview
Frontend change only, against an existing backend endpoint. A new API client `frontend/src/api/version.ts` calls `GET {API_BASE_URL}/api/version` (TEST-05's endpoint). The API base URL, currently private to `frontend/src/api/notes.ts`, moves to `frontend/src/api/baseUrl.ts` so both clients read one source (`coding_standards.md` Section 5, one value, one source). `AppFooter.tsx` stops importing `package.json`, fetches the version once on mount, and renders `Task Notes v{version}` when resolved and `Task Notes` otherwise. Tests: client unit tests, component tests for both paths plus loading, the LandingPage test re-pointed to a mocked version client, the TEST-04 E2E spec re-pointed from the frontend version to the backend version, and a new TEST-08 E2E spec including the unreachable-endpoint edge case.

## Frontend Plan
- Components to create/modify:
  `frontend/src/components/AppFooter.tsx`: remove the `package.json` import; add `useState<string | null>(null)` and a mount `useEffect` that calls `getBackendVersion()` with the same `isMounted` guard pattern `LandingPage.tsx` uses; render `Task Notes` followed by ` v{version}` only when `version` is a non-empty string. The `v` prefix and its leading space are rendered only together with the version, so no dangling `v` or trailing gap appears in the loading or failure state. Keep `data-testid="app-footer"`, the `<footer>` element (contentinfo landmark) and the existing `footerStyle` unchanged.
  `frontend/src/api/version.ts` (new): `getBackendVersion(): Promise<string | null>`. Throws on a non-OK response (message `Loading the version failed: {status} {statusText}`, same shape as `notes.ts`) and on a body whose `version` is not a string; returns `null` when the backend reports an empty string or its `unknown` sentinel; otherwise returns the version string. The component catches any throw and keeps `null`.
  `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim from `notes.ts`, which then imports it. Behaviour of `notes.ts` is unchanged and `notes.test.ts` stays as is (its `vi.resetModules()` re-import re-evaluates `baseUrl.ts` too).
- Routes: none.
- State management: local component state in `AppFooter` (`string | null`); no context, no global store.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required. The backend endpoint the tracker comment asks for, `GET /api/version`, already exists on `main` from TEST-05 (`backend/app/routers/version.py`, `backend/app/services/version_service.py`, `backend/app/schemas/version.py`, registered in `backend/app/main.py`), returns the backend's own version from its package metadata (`backend/pyproject.toml` `[project].version`), and is already covered by `backend/tests/integration/test_version_integration.py`. This item therefore adds a runtime dependency on the backend (the comment's point) without a backend file change; it is called out here, per the comment, rather than left implicit.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (on `API_BASE_URL`, default `http://localhost:8010`); existing endpoint from TEST-05, unchanged
- Request: no body, no query parameters
- Response: 200 with `{"version": "0.1.0"}`; the value is the backend's `[project].version`, or the literal `unknown` when the backend's package metadata is not installed, which the frontend client maps to `null` (footer shows no version)

## Technology Selection
- `frontend/src/api/version.ts` (version client): chose the browser's native `fetch`, as `notes.ts` already does, over adding an HTTP client library such as axios, because `fetch` covers one GET with a JSON body.
- `frontend/src/api/baseUrl.ts` (shared base URL): chose moving the existing constant into its own module over exporting it from `notes.ts` or duplicating it in `version.ts`, because two clients now need one value and a second copy is the drift `coding_standards.md` Section 5 forbids; no stdlib or dependency question arises.
- Footer loading and failure state: chose React's built-in `useState` and `useEffect`, already used by `LandingPage.tsx`, over a data-fetching library (React Query, SWR), because one request on mount with no caching or retry needs nothing more.
- Version source: chose the backend's existing `GET /api/version` (TEST-05, reading `importlib.metadata`, a stdlib call) over the frontend `package.json` import or a Vite `define` build-time variable, because the tracker comment requires the runtime backend value.
- No new dependency is added to `frontend/package.json` or `backend/pyproject.toml`.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: the single `API_BASE_URL` constant (`VITE_API_BASE_URL` with the `http://localhost:8010` default), moved out of `notes.ts`
- [A] frontend/src/api/version.ts: `getBackendVersion()` client for `GET /api/version`, returning the version string or `null` for the backend's unresolved sentinel, throwing on transport, HTTP or shape failure
- [A] frontend/src/api/version.test.ts: Vitest unit tests for the version client with `fetch` stubbed (request URL, sentinel mapping, non-OK throw, malformed body throw)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: Playwright spec: footer shows the backend-reported version; footer renders the app name without a version when `/api/version` is unreachable (request aborted with `page.route`)
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios, one per acceptance criterion plus the unreachable-backend edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/TEST-08/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/AppFooter.tsx: drop the `package.json` import; fetch the version on mount through `getBackendVersion()`; render `Task Notes v{version}` when resolved, `Task Notes` alone while loading and on failure
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; replace the `package.json` version assertion with the present, absent, loading and backend-not-frontend cases
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` alongside `../api/notes`; the footer test asserts the mocked backend version instead of the `package.json` version (it would otherwise fire a real fetch and assert `0.0.0`)
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of defining it; no behaviour change
- [D] e2e/tests/TEST-04_page_footer.spec.ts: its expected version is read from `backend/pyproject.toml` `[project].version` instead of `frontend/package.json`, because the footer now shows the backend version; test titles that name `frontend/package.json` are renamed to name the backend version

`frontend/src/components/LandingPage.tsx` is deliberately not modified: the footer fetches its own version, so the page keeps rendering `<AppFooter />` as is (stated for the BUG-04 scheduling note in the map).
No backend file is created or modified (see `## Backend Plan`).
No dependency manifest changes, so no lockfile (`frontend/package-lock.json`, `backend/uv.lock`) is regenerated.
Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test infrastructure change, and neither file mentions the footer or its version source.
TEST-04's historical UAT artifacts (`e2e/uat/scenarios/TEST-04_page_footer.feature`, `e2e/uat/scripts/TEST-04_page_footer_uat_script.md`) are left untouched as the record of that item; this item's own UAT artifacts carry the new behaviour.

## Testing Strategy
- Unit tests: the version client (`frontend/src/api/version.test.ts`, `fetch` stubbed as `notes.test.ts` does) and the footer component (`frontend/src/components/AppFooter.test.tsx`, `../api/version` mocked with `vi.mock`), including the loading state via a never-resolving promise and the failure state via a rejected promise. `LandingPage.test.tsx` keeps its suite green by mocking the version client.
  - Directory: frontend tests beside the file they cover (`frontend/src/`), per `.claude/project-standards.md` Layout
  - Naming: `{Component}.test.tsx` / `{module}.test.ts`
- Integration tests: no new integration test. The backend endpoint is unchanged and already covered by `backend/tests/integration/test_version_integration.py`; its existing `test_get_version_returns_200_with_version_from_pyproject` is cited as the backend half of criteria 2 and 5.
  - Directory: backend/tests/integration/
- E2E tests: new spec for the footer's real runtime fetch through the browser (which alone exercises CORS between :5183 and :8010) and the unreachable-endpoint edge case; TEST-04's spec re-pointed to the backend version.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the unreachable-backend edge case
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend-reported version in the footer of the landing page`, `renders the version the backend reports` | — |
| 2 | The version comes from a single declared source (the backend at runtime), never a string typed into the component | Unit | `fetches the version from the backend's /api/version endpoint`, `renders the version the backend reports`, `test_get_version_returns_200_with_version_from_pyproject` | verifying it needs no navigation or interaction: it is which URL the client calls and that the component renders the client's value, plus the backend's existing router test for where that value comes from |
| 3 | When the version cannot be resolved, the footer renders without it, never `undefined`, `null` or an empty gap | Unit | `renders the app name alone when the version request fails`, `renders the app name alone when the backend reports no resolvable version`, `returns null when the backend reports its unknown sentinel` | verifying it needs no navigation or interaction: it is a render branch on a rejected or null client result; the browser-level edge case is additionally exercised by `shows the footer without a version when /api/version is unreachable` |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version the backend reports`, `renders the app name alone when the version request fails` | the criterion itself names a component test |
| 5 | `GET /api/version` returns the backend's version and the footer fetches it, so a frontend rebuilt against an older backend shows the backend's version | Unit | `shows the backend version rather than the frontend package version`, `test_get_version_returns_200_with_version_from_pyproject` | verifying it needs no navigation or interaction: it is the component rendering a backend value that differs from `package.json`, and the existing endpoint's router test |
| 6 | The footer's loading and failure states are decided and recorded | Unit | `renders the app name alone while the version request is pending`, `renders the app name alone when the version request fails` | verifying it needs no navigation or interaction: both states are render branches on a pending or rejected promise |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Go to `/`, read `getByTestId("app-footer")`, expect it to contain `Task Notes` and the version read from `backend/pyproject.toml` | Given the stack is running, When I open the landing page, Then the footer reads "Task Notes v0.1.0" |
| 2 | Single declared source, the backend at runtime | covered at Unit, see Criterion coverage | Given the backend reports version 0.1.0, When I open the landing page, Then the footer shows 0.1.0 and not the frontend package version 0.0.0 |
| 3 | Unresolvable version renders without it | covered at Unit, see Criterion coverage; the E2E edge-case spec aborts `**/api/version` with `page.route` and expects the footer text to be exactly `Task Notes` | Given the backend is stopped, When I open the landing page, Then the footer reads "Task Notes" with no version, "v", "unknown", "undefined" or "null" |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter tests, Then they pass |
| 5 | Footer shows the backend's version, not the frontend's | covered at Unit, see Criterion coverage; the E2E spec of criterion 1 asserts the backend version, which differs from `frontend/package.json` | Given the backend reports 0.1.0 and frontend/package.json says 0.0.0, When I open the landing page, Then the footer shows 0.1.0 |
| 6 | Loading and failure states decided | covered at Unit, see Criterion coverage | Given the version request is slow, When the page first renders, Then the footer reads "Task Notes" and gains " v0.1.0" once the response arrives |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: the stack is running with `docker compose up -d --build` from the repository root (frontend on http://localhost:5183, backend on http://localhost:8010).
1. Open `http://localhost:5183/` in a browser → the landing page shows the heading "Task Notes", the note form, and a footer at the bottom.
2. Read the footer text → it reads exactly `Task Notes v0.1.0` (the `[project].version` in `backend/pyproject.toml`).

### Criterion 2: The version comes from a single declared source, the backend at runtime
Prerequisites: as for criterion 1.
1. Run `curl -s http://localhost:8010/api/version` in a terminal → it prints `{"version":"0.1.0"}`.
2. Open `frontend/package.json` → its `version` field reads `0.0.0`.
3. Open `http://localhost:5183/`, open DevTools → Network, reload → one request to `http://localhost:8010/api/version` with status 200 is listed.
4. Read the footer → it reads `Task Notes v0.1.0`, the backend's value from step 1, not `0.0.0`.
5. Open `frontend/src/components/AppFooter.tsx` → it contains no version literal and no `package.json` import.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: as for criterion 1.
1. Run `docker compose stop backend` → the backend container stops.
2. Reload `http://localhost:5183/` → the page still renders the heading and the note form.
3. Read the footer → it reads exactly `Task Notes`: no `v`, no `unknown`, no `undefined`, no `null`, and no trailing space before the end of the footer.
4. Run `docker compose start backend`, wait until `curl -s http://localhost:8010/api/version` prints `{"version":"0.1.0"}`, and reload the page → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0, and the listed tests include `renders the version the backend reports` and `renders the app name alone when the version request fails`.

### Criterion 5: The footer shows the backend's version, not the frontend's own
Prerequisites: as for criterion 1.
1. Confirm `frontend/package.json` says `0.0.0` and `curl -s http://localhost:8010/api/version` prints `{"version":"0.1.0"}` → the two versions differ.
2. Open `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`, the backend's version.
3. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: no failed or errored test on its summary line, exit code 0.

### Criterion 6: The loading and failure states are decided and recorded
Prerequisites: as for criterion 1.
1. Open `http://localhost:5183/` with DevTools open, Network → right-click the `version` request → Block request URL, then reload → the footer reads `Task Notes` with no version (failure state, same as the loading state).
2. Remove the block, set Network throttling to "Slow 3G" and reload → the footer first reads `Task Notes`, then changes to `Task Notes v0.1.0` once the request completes (loading state, then resolved).
3. Open this plan's `## Re-Plan Feedback` → the loading and failure decision is recorded there.
