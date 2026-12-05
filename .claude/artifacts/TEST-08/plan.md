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
<!-- Criterion 2 is restated per the tracker comment below, which overrides the description where they disagree. Criterion 5 makes the comment's endpoint requirement checkable. -->
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source: the backend's `GET /api/version`, fetched at runtime, never `frontend/package.json`, a build-time variable, or a string typed into the component. A frontend rebuilt against an older backend shows the backend's version, not its own.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.
- [ ] 5. `GET /api/version` returns the backend's version (tracker comment).

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. [...] The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. [...] This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: criterion 2 restated (the comment overrides the description's "frontend package metadata or a build-time variable"); `AppFooter.tsx` stops importing `package.json` and fetches `GET /api/version` through a new client module `frontend/src/api/version.ts`; criterion 5 added; E2E proves the partial-deploy case by serving a backend version different from the frontend's own `0.0.0`. The three explicit decisions follow.
- Decision, loading state (recorded, not defaulted): before the fetch resolves, the footer renders the app name alone, `Task Notes`, with no version, no placeholder, no spinner and no trailing ` v`. It is never blank: the footer element and the app name are present from the first render.
- Decision, failure state (recorded, not defaulted): when `/api/version` is unreachable (network error), answers non-2xx, answers a body without a non-empty string `version`, or answers the backend's own unresolved sentinel `unknown` (`UNKNOWN_VERSION` in `backend/app/services/version_service.py`), the footer renders exactly what it renders while loading: `Task Notes` alone. It never reads `unknown`, `undefined`, `null` or `v` followed by nothing. Why not `unknown`: criterion 3 says the footer renders WITHOUT the version when it cannot be resolved, and a footer reading `unknown` would make a claim the page cannot back; why not blank: a blank footer is indistinguishable from a broken page. One consequence is deliberate: a request that hangs forever looks identical to a failed one, so no timeout logic is needed to keep the footer correct.
- Decision, backend scope (stated, as the comment demands): this correction turns a frontend-only item into one that DEPENDS on a backend endpoint. The endpoint the comment asks for already exists on main: `GET /api/version` was delivered by TEST-05 (`backend/app/routers/version.py`, `backend/app/services/version_service.py`, `backend/app/schemas/version.py`, registered in `backend/app/main.py`), returns `{"version": "<backend pyproject version>"}`, and is covered by `backend/tests/integration/test_version_integration.py`. CORS already allows `GET` from `http://localhost:5183`. So the backend change is zero files: `## Backend Plan` says "No backend changes required" and the File Manifest carries no `[B]` entry, by decision and not by omission. If a reviewer expected a new endpoint, this is why there is none. The frontend's runtime dependency on the backend is the real scope change, and it is recorded here.
- Assumption (ambiguity): the description's note that the item "modifies `LandingPage.tsx`" is not followed. The fetch lives inside `AppFooter.tsx`, so `LandingPage.tsx` is untouched; only `LandingPage.test.tsx` changes (its footer assertion imported the frontend `package.json` version, which the footer no longer shows). This also keeps TEST-08 off BUG-04's likely file.
- Not acted on: the ~75 mayker-dev notes from earlier runs whose PRs were reset away and the operator reset note on the ticket are run bookkeeping, not feedback on the feature, per the dispatch.

## Plan Overview
Frontend change plus test updates, no backend code. A new API client module fetches the backend version; `AppFooter` calls it once on mount and renders `Task Notes v{version}` when resolved and `Task Notes` otherwise. The API base URL moves into one shared module so the notes and version clients cannot drift (`coding_standards.md` Section 5: one value, one source). Existing tests that asserted the frontend `package.json` version in the footer (the AppFooter and LandingPage component tests, and TEST-04's E2E spec) are updated to the backend source.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/apiBaseUrl.ts` (new): exports `API_BASE_URL` = `import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim from `notes.ts`.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./apiBaseUrl` instead of declaring it; behaviour unchanged (`notes.test.ts`'s `vi.resetModules()` override test keeps working because the re-import re-evaluates the shared module too).
  - `frontend/src/api/version.ts` (new): `getBackendVersion(): Promise<string>` calls `fetch(API_BASE_URL + "/api/version")`; throws on non-ok (same `requestFailed`-style message: `Loading the version failed: {status} {statusText}`); throws when the body's `version` is not a non-empty string; otherwise returns it verbatim. Exports `UNKNOWN_BACKEND_VERSION = "unknown"` with a `//` comment naming `backend/app/services/version_service.py` `UNKNOWN_VERSION` as its counterpart. Leading `//` comment block per the project's documentation convention.
  - `frontend/src/components/AppFooter.tsx` (modify): remove `import { version } from "../../package.json"`. `useState<string | null>(null)`; `useEffect` calls `getBackendVersion()` once, with the same `isMounted` guard `LandingPage.tsx` uses; on resolve sets the value unless it equals `UNKNOWN_BACKEND_VERSION`; on reject leaves it `null`. Renders `{APP_NAME}` followed by ` v{version}` only when `version` is non-null. Keeps `data-testid="app-footer"`, the `<footer>` (contentinfo) element and `footerStyle` unchanged.
- Routes: none.
- State management: local component state in `AppFooter`; no context, no store.
- Design reference notes: AI freestyle (Design Reference mode NONE); the existing footer style (`fontSize 0.875rem`, `color #5f5f5f`, `marginTop 1.5rem`) is kept unchanged, and the loading and failure states use the same style with the version suffix absent.

## Backend Plan
No backend changes required. `GET /api/version` already exists on main from TEST-05 and already returns the backend's version; see the backend-scope decision in `## Re-Plan Feedback`.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05; base `VITE_API_BASE_URL`, default `http://localhost:8010`)
- Request: no body, no parameters
- Response: 200, `{"version": "0.1.0"}` (the backend's `[project].version` from `backend/pyproject.toml`, or the sentinel `"unknown"` when the distribution is not installed). Frontend treats non-2xx, a network error, a body without a non-empty string `version`, and `"unknown"` as unresolved.

## Technology Selection
- Backend version source: chose the existing `GET /api/version` (installed project dependency path: the endpoint TEST-05 built) over adding any new endpoint, because it already returns exactly the backend's version.
- `frontend/src/api/version.ts` HTTP call: chose the platform `fetch` already used by `notes.ts` over an HTTP library (none installed, none needed).
- Footer loading and failure handling: chose React `useState` and `useEffect` (installed) over a data-fetching library, because one request on mount needs nothing more.
- `frontend/src/api/apiBaseUrl.ts`: no stdlib call, native platform feature or installed dependency shares a constant between two modules, so it is a three-line module built here, chosen over duplicating the base URL in `version.ts`.
- No new dependency is added.

## File Manifest
### New files
- [A] frontend/src/api/apiBaseUrl.ts: the single `API_BASE_URL` both API clients import
- [A] frontend/src/api/version.ts: `getBackendVersion()` client for `GET /api/version` and the `UNKNOWN_BACKEND_VERSION` constant
- [A] frontend/src/api/version.test.ts: client unit tests with `fetch` stubbed
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: browser specs for the backend version in the footer, the partial-deploy case and the unreachable case
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./apiBaseUrl` instead of declaring it
- [A] frontend/src/components/AppFooter.tsx: drop the `package.json` import; fetch the backend version on mount; render the version only when resolved
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; assert version-present, pending, failed and `unknown` paths
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` and assert the footer shows the mocked backend version instead of the frontend `package.json` version
- [D] e2e/tests/TEST-04_page_footer.spec.ts: read the expected version from `backend/pyproject.toml` instead of `frontend/package.json`, since the footer now shows the backend's version
No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test infrastructure changes (`VITE_API_BASE_URL` is already documented by TEST-03's setup). `frontend/src/components/LandingPage.tsx` is deliberately NOT modified. TEST-04's committed Gherkin and UAT script still describe the `package.json` source; they are TEST-04's historical artifacts, are only validated for well-formedness, and are left unchanged.

## Testing Strategy
- Unit tests: `version.ts` client (ok, non-ok, malformed body, network failure) with `fetch` stubbed; `AppFooter` with `../api/version` mocked (present, pending, rejected, `unknown`); `LandingPage` footer composition with the client mocked.
  - Directory: co-located beside the module under `frontend/src/` (Vitest, the project's layout)
  - Naming: `{Module}.test.tsx` / `{module}.test.ts`
- Integration tests: no new test; the existing backend router tests already cover `GET /api/version`, and no backend code changes.
  - Directory: backend/tests/integration/
- E2E tests: footer shows the real backend version; footer shows a route-fulfilled backend version that differs from the frontend's own; footer shows `Task Notes` alone when `/api/version` is aborted. TEST-04's spec updated to the backend source.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the unreachable-backend edge case
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version in the landing page footer` | — |
| 2 | The version comes from the backend's GET /api/version at runtime, never package.json or a typed string; an older backend's version wins | Unit | `renders the version the backend reports, not the frontend package version`, `returns the version string from GET /api/version`, `renders the footer with the backend version` | verifying the source needs no navigation: it is which client the component calls, asserted with the client mocked to a value unlike package.json (E2E `shows the backend version, not the frontend bundle version` adds the browser check) |
| 3 | When the version cannot be resolved, the footer renders without it, no undefined, null or gap | Unit | `renders the app name alone while the version request is pending`, `renders the app name alone when the version request fails`, `renders the app name alone when the backend reports an unknown version`, `rejects when the response is not ok`, `rejects when the body carries no non-empty version string`, `rejects when the network request fails` | verifying it needs no navigation or interaction: it is component render logic per client outcome (E2E `renders the footer without a version when the version endpoint is unreachable` is the edge-case spec) |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version the backend reports, not the frontend package version`, `renders the app name alone when the version request fails` | the criterion itself names a component test |
| 5 | GET /api/version returns the backend's version | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_answers_when_database_url_is_unset` | it is a router behaviour with no UI; the existing TEST-05 tests cover it and no backend code changes |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version | Open `/`, read `app-footer`, expect `Task Notes v` plus the version parsed from `backend/pyproject.toml` | Given the stack is running, When I open the landing page, Then the footer reads Task Notes v0.1.0 |
| 2 | Version from the backend at runtime | covered at Unit, see Criterion coverage; browser check: `page.route` fulfils `/api/version` with `{"version": "9.9.9-backend"}`, expect `v9.9.9-backend` and not `v0.0.0` | Given the backend reports 0.1.0 and the frontend package says 0.0.0, When I open the landing page, Then the footer shows 0.1.0 |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage; edge spec: `page.route` aborts `/api/version`, expect footer text exactly `Task Notes` | Given the backend is stopped, When I open the landing page, Then the footer reads Task Notes with no version |
| 4 | Component test covers both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When it runs, Then the AppFooter tests pass |
| 5 | Endpoint returns backend version | covered at Integration, see Criterion coverage | Given the backend is running, When I request GET /api/version, Then the body is version 0.1.0 |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: the stack is running (`docker compose up -d` at the repo root), frontend on http://localhost:5183, backend on http://localhost:8010; `backend/pyproject.toml` has `version = "0.1.0"`.
1. Open http://localhost:5183/ in a browser → the landing page shows the heading `Task Notes`.
2. Scroll to the bottom of the page → the footer reads `Task Notes v0.1.0`.

### Criterion 2: The version comes from the backend at runtime
Prerequisites: as Criterion 1; `frontend/package.json` still has `"version": "0.0.0"`.
1. Open http://localhost:8010/api/version in a browser tab → the page shows `{"version":"0.1.0"}`.
2. Open http://localhost:5183/ → the footer reads `Task Notes v0.1.0`, the backend's value, and nowhere reads `v0.0.0`.
3. Open browser DevTools → Network, reload http://localhost:5183/ → a GET request to `http://localhost:8010/api/version` appears with status 200, proving the value is fetched at runtime.
4. Open `frontend/src/components/AppFooter.tsx` → it contains no `package.json` import and no literal version string.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: as Criterion 1.
1. Stop the backend only: `docker compose stop backend` → http://localhost:8010/api/version no longer answers.
2. Reload http://localhost:5183/ → the footer reads exactly `Task Notes`: no `v`, no `unknown`, no `undefined`, no `null`, no trailing space or gap.
3. Watch the footer right after a hard reload with the backend running (`docker compose start backend` first) → it shows `Task Notes`, then `Task Notes v0.1.0` once the request resolves; it is never blank.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read `frontend/src/components/AppFooter.test.tsx` → it holds `renders the version the backend reports, not the frontend package version` (present path) and `renders the app name alone when the version request fails` (absent path).

### Criterion 5: GET /api/version returns the backend's version
This is a backend response with no UI of its own; the observable check is the response body.
1. With the backend running, open http://localhost:8010/api/version → the body is `{"version":"0.1.0"}`, matching `backend/pyproject.toml`.
2. Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` against the run's database → the run passes: no failed or errored test on its summary line, exit code 0.
