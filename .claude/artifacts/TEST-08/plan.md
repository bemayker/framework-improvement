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
<!-- Criterion 2 is amended by the newest tracker comment (see Re-Plan Feedback): a comment overrides the description where the two disagree. Criterion 3 is extended with the loading state the same comment asks to be decided. -->
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. (amended by tracker comment) The version comes from the backend at runtime, through `GET /api/version`, never from `frontend/package.json` at build time and never from a string typed into the component. A frontend rebuilt against an older backend shows the backend's version, not its own.
- [ ] 3. (extended by tracker comment) When the version cannot be resolved (request still in flight, `/api/version` unreachable or non-OK, or the backend reporting its `unknown` sentinel), the footer renders the app name without a version rather than showing `undefined`, `null`, `unknown` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. [...] The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by:
  (a) Source of the version: criterion 2 is rewritten to the backend runtime source. The footer fetches `GET /api/version` through a new client `frontend/src/api/version.ts`; `AppFooter.tsx` stops importing `frontend/package.json`.
  (b) The endpoint the comment asks to add ALREADY EXISTS on main: TEST-05 shipped `backend/app/routers/version.py` (`GET /api/version` returning `{"version": "<backend/pyproject.toml [project].version>"}` via `importlib.metadata`), registered in `backend/app/main.py` line 56, with unit and integration tests. CORS already admits `http://localhost:5183` for GET (`backend/app/core/config.py` DEFAULT_CORS_ORIGINS, `main.py` allow_methods). So the backend change the comment anticipates is zero lines of production code: this plan adds no backend file, and says so here and in `## Backend Plan` rather than leaving the manifest silent. The item is no longer "frontend only" in what it depends on (it now needs a running backend to show a version), but it remains frontend-only in what it edits.
  (c) Loading state, decided: the footer renders `Task Notes` with no version, no `v`, no placeholder, no gap. Not blank, not `unknown`, not `Loading…`.
  (d) Failure state, decided: identical to loading, `Task Notes` with no version. This covers a network error, a non-OK status, a body without a string `version`, and the backend's own `unknown` sentinel (`version_service.UNKNOWN_VERSION`), which the client maps to "no version" so the footer never reads `vunknown`. Reason: criterion 3 already says "renders without it" for the unresolvable case, and a footer reading `unknown` would claim the backend answered with a version when it did not. The trade-off accepted: loading and failure are visually indistinguishable in the footer; the distinction is observable in the browser network panel, and a footer status indicator would be gold plating beyond the criteria.
- Not acted on: the 2026-09-07 operator reset note for measured run 3 (recorded in `.claude/artifacts/TEST-08/decisions.md`), because every sandbox reset since supersedes it.
- Merged since the last plan: n/a (fresh plan, no earlier plan for TEST-08).

## Plan Overview
Frontend-only edit set that consumes an existing backend endpoint. A new typed API client `frontend/src/api/version.ts` calls `GET {API_BASE_URL}/api/version` and resolves the version string, or `null` when the backend reports its `unknown` sentinel; it throws on network failure, a non-OK status or an unexpected body, matching `frontend/src/api/notes.ts`. The API base URL moves out of `notes.ts` into `frontend/src/api/baseUrl.ts` so both clients read one source (`coding_standards.md`, the rule "one value, one source"). `AppFooter.tsx` fetches the version on mount, holds it in local state, and renders ` v{version}` in its own `data-testid="app-footer-version"` span only when one resolved. `LandingPage.tsx` is NOT modified: the footer owns its fetch, which keeps this item off the file BUG-04 and TEST-10 share. TEST-04's footer spec, Gherkin and UAT script currently assert the frontend `package.json` version (`0.0.0`); the backend reports `0.1.0`, so those three are updated to the new source, otherwise TEST-04's E2E spec fails the moment this lands.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL`, the `VITE_API_BASE_URL ?? "http://localhost:8010"` resolution moved verbatim from `notes.ts`.
  - `frontend/src/api/version.ts` (new): `export async function getBackendVersion(): Promise<string | null>`. `fetch(`${API_BASE_URL}/api/version`)`; non-OK throws `Loading the version failed: {status} {statusText}`; a body whose `version` is not a non-empty string throws `Loading the version failed: unexpected response`; `version === "unknown"` resolves `null` (constant `BACKEND_UNKNOWN_VERSION = "unknown"`, with a why-comment naming `backend/app/services/version_service.py` UNKNOWN_VERSION as the value it mirrors).
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./baseUrl`; delete its local `DEFAULT_API_BASE_URL` and `API_BASE_URL`. No behaviour change.
  - `frontend/src/components/AppFooter.tsx` (modify): remove the `package.json` import; `useState<string | null>(null)`; `useEffect` calling `getBackendVersion()` once on mount with the same `isMounted` guard `LandingPage.tsx` uses; `.catch` leaves state `null`. Render `Task Notes` always, then `{version && <span data-testid="app-footer-version"> v{version}</span>}`. Keep `data-testid="app-footer"`, the `<footer>` element (contentinfo landmark) and `footerStyle` unchanged.
  - `frontend/src/components/AppFooter.test.tsx` (modify): mock `../api/version`; replace the package.json assertion with the present and absent paths (test ids in Criterion coverage).
  - `frontend/src/components/LandingPage.test.tsx` (modify): add `vi.mock("../api/version", ...)` resolving `"0.1.0"`; drop the `package.json` import; rename and rewrite the footer test to assert the mocked backend version. Without the mock the footer would call real `fetch` under jsdom.
  - `frontend/src/components/LandingPage.tsx`: NOT modified.
- Routes: none.
- State management: local `useState` in `AppFooter`, one fetch per mount, no retry, no polling.
- Design reference notes: AI freestyle (Design Reference mode NONE). Existing footer values are kept unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem; the version span inherits them.

## Backend Plan
No backend changes required.
The tracker comment asks for a backend endpoint; it is already on main from TEST-05 (`backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`, registered in `backend/app/main.py`), covered by `test_get_version_returns_200_with_version_from_pyproject`. CORS for GET from `http://localhost:5183` is already configured. Recorded here so the absence of backend files in the manifest is a decision, not an omission.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (backend base `VITE_API_BASE_URL`, default `http://localhost:8010`)
- Request: no body, no parameters
- Response: 200 `{"version": "0.1.0"}` (value is `backend/pyproject.toml` [project].version at runtime; `{"version": "unknown"}` when the distribution metadata is not installed). Existing contract from TEST-05, unchanged.

## Technology Selection
- Version fetch: chose the native `fetch` already used by `frontend/src/api/notes.ts` over adding axios or a data-fetching library, because the platform covers one GET.
- Footer loading and failure state: chose React `useState` and `useEffect` (installed) over a query/cache library, because one fetch per mount needs no cache or retry.
- `frontend/src/api/baseUrl.ts`: no stdlib call, native platform feature or installed dependency holds a shared project constant, so it is a three-line module built here; chosen over duplicating the URL in `version.ts`.
- Backend version source: chose the existing `GET /api/version` (TEST-05, `importlib.metadata`) over a new endpoint, because it already returns the backend's runtime version.
- No new dependency is added.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: single source of API_BASE_URL for every API client
- [A] frontend/src/api/version.ts: typed client for GET /api/version, null for the backend unknown sentinel
- [A] frontend/src/api/version.test.ts: client unit tests with fetch stubbed
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: footer shows the version from the live /api/version response, and the name alone when the request is aborted
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios, one per criterion plus the unreachable-backend edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script per build-feature Section 14 step 3

### Modified files
- [A] frontend/src/api/notes.ts: import API_BASE_URL from ./baseUrl instead of defining it
- [A] frontend/src/components/AppFooter.tsx: fetch the backend version on mount, render it only when resolved, drop the package.json import
- [A] frontend/src/components/AppFooter.test.tsx: mock ../api/version, assert version present, loading, failure and unknown-sentinel paths
- [A] frontend/src/components/LandingPage.test.tsx: mock ../api/version and assert the footer shows the backend version instead of package.json
- [D] e2e/tests/TEST-04_page_footer.spec.ts: expected version comes from backend/pyproject.toml instead of frontend/package.json
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: line 15 expected version source becomes the backend GET /api/version
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: prerequisite and step 4 compare against GET /api/version instead of frontend/package.json

`frontend/src/components/LandingPage.tsx` is deliberately absent: the footer owns its fetch, so the file shared with BUG-04 and TEST-10 is not edited.
No backend file is listed: the endpoint exists (see Backend Plan).
No lockfile changes: no dependency is added or removed.
No README.md or docs/DEVELOPMENT.md change: project structure, run configuration, dependencies and test infrastructure are unchanged.

## Testing Strategy
- Unit tests: frontend client `getBackendVersion` (OK, unknown sentinel, non-OK, bad body) and `AppFooter` render states (resolved, loading, failure, unknown sentinel, backend-vs-package source); `LandingPage` footer assertion updated. Backend version service is already covered by `backend/tests/unit/test_version_service_unit.py`; no new backend tests because no backend code changes.
  - Directory: frontend tests beside each module under `frontend/src/` (project-standards Layout); backend unit dir `backend/tests/unit/` unchanged
  - Naming: `{Module}.test.ts(x)` beside the module
- Integration tests: no new ones; the existing `backend/tests/integration/test_version_integration.py` covers the endpoint the footer consumes and must stay green.
  - Directory: backend/tests/integration/
- E2E tests: one new spec with the criterion-1 happy path (expected value read from the actual `/api/version` response via `page.waitForResponse`, so the assertion holds whatever the deployed backend reports) and the required edge case (`page.route("**/api/version", route => route.abort())`, footer text equals `Task Notes`, `app-footer-version` absent). TEST-04 spec updated so it no longer asserts the frontend package version.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the unreachable-backend edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version from GET /api/version in the footer`, `renders the footer with the app name and the backend version` | — |
| 2 | (amended) The version comes from the backend at runtime via GET /api/version, never from frontend package.json | Unit | `shows the backend version, not the frontend package version`, `requests GET /api/version from the default base URL and returns the version` | verifying it needs no navigation or interaction: it is the footer's data source, decided by the client call and the rendered value; the endpoint itself is already covered by `test_get_version_returns_200_with_version_from_pyproject` |
| 3 | (extended) When the version cannot be resolved the footer shows the app name without a version, never undefined, null, unknown or a gap | Unit | `renders the app name without a version while the version is loading`, `renders the app name without a version when the version request fails`, `renders the app name without a version when the backend reports no resolvable version`, `returns null when the backend reports the unknown sentinel`, `throws with the status and reason when the version response is not OK`, `throws when the version response has no string version` | verifying it needs no navigation or interaction: it is a render rule over a resolved or rejected promise; the E2E edge spec `shows the app name without a version when /api/version is unreachable` adds a browser check on top |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the backend version once it resolves`, `renders the app name without a version when the version request fails` | the criterion asks for a component test by definition |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | goto `/`, wait for the `/api/version` response, assert `app-footer` contains `Task Notes v{response.version}` | Given the app is running When I open the landing page Then the footer reads Task Notes v followed by the backend version |
| 2 | Version comes from the backend at runtime | covered at Unit, see Criterion coverage | Given the backend reports 0.1.0 and frontend/package.json says 0.0.0 When I open the landing page Then the footer shows 0.1.0 |
| 3 | Unresolvable version shows the name alone | edge spec: abort `**/api/version`, assert footer text is exactly `Task Notes` and `app-footer-version` is absent | Given the backend is stopped When I open the landing page Then the footer reads Task Notes with no version and no gap |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite When I run AppFooter.test.tsx Then the run passes |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: from the repository root, `docker compose up -d --build` has finished and all three services (db, backend, frontend) are running.
1. In a terminal run `curl -s http://localhost:8010/api/version` → it prints `{"version":"0.1.0"}` (the value of `version` in `backend/pyproject.toml`; note it if it has since been bumped).
2. Open `http://localhost:5183/` in a browser → the landing page shows the `Task Notes` heading.
3. Scroll to the footer at the bottom of the page → it reads `Task Notes v0.1.0`, the same value as step 1.

### Criterion 2: The version comes from the backend at runtime, not frontend/package.json
Prerequisites: the stack from Criterion 1 is running.
1. Open `frontend/package.json` and read its `version` field → it is `0.0.0`.
2. Open `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`, not `Task Notes v0.0.0`.
3. Open browser DevTools, Network tab, reload the page → a request to `http://localhost:8010/api/version` appears with status 200 and response `{"version":"0.1.0"}`, and the footer value matches it.

### Criterion 3: An unresolvable version shows the app name without a version
Prerequisites: the stack from Criterion 1 is running.
1. Run `docker compose stop backend` from the repository root → the backend container stops.
2. Reload `http://localhost:5183/` → the footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing space or empty gap.
3. In DevTools, Elements tab, inspect the `footer` element → it contains no element with `data-testid="app-footer-version"`.
4. Run `docker compose start backend`, wait until `curl -s http://localhost:8010/api/version` answers, then reload the page → the footer reads `Task Notes v0.1.0` again.
5. Loading state: in DevTools, Network tab, set throttling to `Slow 3G` and reload → until the `/api/version` request completes the footer reads `Task Notes` with no version, then changes to `Task Notes v0.1.0`.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed test and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains a test titled `renders the backend version once it resolves` (version present) and one titled `renders the app name without a version when the version request fails` (version absent).
