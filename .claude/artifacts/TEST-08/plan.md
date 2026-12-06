# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What:** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Acceptance criteria:**
> 1. The footer renders the version string on the landing page.
> 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component.
> 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
> 4. A component test asserts both paths: version present, and version absent.
>
> **Notes:** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.
>
> (ClickUp task 123k99ctgch. The description is amended by the newest tracker comment, recorded under Re-Plan Feedback; where the two disagree the comment wins, and the criteria below carry the amendment.)

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, never a string typed into the component. Amended by the tracker comment: that source is the backend, read at runtime from `GET /api/version` (which reports `[project].version` of `backend/pyproject.toml` through installed package metadata), not `frontend/package.json` at build time. A frontend built against an older or newer backend shows the backend's version, not its own.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap. Amended by the tracker comment, with the recorded decision: before the fetch resolves (loading) and when `/api/version` is unreachable, answers non-2xx, returns a body without a non-empty string `version`, or returns the backend's own `unknown` sentinel, the footer reads `Task Notes` with no version part. It never reads `unknown`, never shows a placeholder, and is never blank.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own." → Addressed by: the footer stops importing `frontend/package.json` and fetches `GET /api/version` through a new client module `frontend/src/api/version.ts`. **The endpoint is not added, because it already exists on main** (TEST-05: `backend/app/routers/version.py`, `backend/app/services/version_service.py`, `backend/app/schemas/version.py`, registered in `backend/app/main.py`, covered by `backend/tests/integration/test_version_integration.py`), returning `{"version": "<pyproject version>"}` and `unknown` when the distribution metadata is missing. Adding a second one would duplicate a live route. Criterion 2 is amended accordingly, and the new E2E spec asserts the backend's version (`0.1.0`), which differs from the frontend's own `0.0.0`, so the "frontend shows the backend's version, not its own" property is observed directly.
- Comment (tracker), same comment: "The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted." → Addressed by: **decision recorded.** Loading: the footer renders `Task Notes` (app name only, no version, no spinner, no placeholder text). Failure (network error, non-2xx, malformed body): the footer renders `Task Notes`, identical to loading. The backend's own `unknown` sentinel and an empty string are treated as unresolved too and render `Task Notes`. The footer is therefore **never blank and never reads `unknown`**. Reason: the original criterion 3 already requires rendering without the version rather than a filler value; `unknown` is exactly such a filler, and an app-name-only footer keeps the landmark present and the layout stable while the fetch is in flight. Once resolved, it reads `Task Notes v{version}` (the existing TEST-04 format, unchanged).
- Comment (tracker), same comment: "This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: stated here and in Plan Overview. **This item now depends on the backend at runtime** (the footer's content comes from the API), but it **makes no backend code change**, because the endpoint the comment asks for shipped with TEST-05 (a declared dependency of this item). The description's "Touches no backend file" stays true for the diff; "genuinely parallel" stays true for scheduling, since no backend file is in the manifest. The Backend Plan says "No backend changes required" for that reason, and no `[B]` entry appears.
- Comment (tracker), older operator note on a measured-run state reset → not acted on because it is not a requirement: it records that a code revert happened, and that revert has landed on main (88fbe6e4), which is this plan's base.
- Concurrency note from the dispatch (BUG-04 serialized behind this item on `frontend/src/components/LandingPage.tsx`) → Addressed by: this plan does **not** modify `LandingPage.tsx` (the footer fetches its own data, so the page needs no change). It does modify `frontend/src/components/LandingPage.test.tsx`, whose footer assertion imports the `package.json` version and would fail after this change; recorded in `shared_risks.md`.

## Plan Overview
Switch the footer's version source from the frontend bundle (`frontend/package.json`, build time) to the backend (`GET /api/version`, runtime). Frontend layer only: a new API client function in the existing single client layer, a small shared module for the API base URL so the notes client and the version client read one value, and `AppFooter` fetching on mount with an explicit unresolved state. **Backend: the endpoint the tracker comment asks for already exists on main from TEST-05, so no backend file changes**; the item nevertheless now relies on the backend at runtime, which the description did not anticipate. Two existing test files that assert the old `package.json` source are updated (the LandingPage component test and TEST-04's E2E spec), because after this change the footer shows `0.1.0` (backend) rather than `0.0.0` (frontend).

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/client.ts` (new): exports `API_BASE_URL` (moved verbatim from `notes.ts`: `import.meta.env.VITE_API_BASE_URL` with the existing documented default `http://localhost:8010`) and `requestFailed(operation, response)` (moved verbatim). One value, one source for the base URL (`coding_standards.md`, its configuration and deployment-dependent values rule).
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` and `requestFailed` from `./client`; behaviour unchanged.
  - `frontend/src/api/version.ts` (new): `fetchBackendVersion(): Promise<string | null>`. GETs `${API_BASE_URL}/api/version`; throws `requestFailed("Loading the version", response)` on non-2xx; throws an `Error` when the body has no string `version` field; resolves `null` when the trimmed `version` is empty or equals the backend's `unknown` sentinel; otherwise resolves the trimmed string. Type `VersionResponse = { version: string }`.
  - `frontend/src/components/AppFooter.tsx` (modify): drop the `package.json` import. `useState<string | null>(null)`; `useEffect` on mount calls `fetchBackendVersion()`, sets the result, `.catch` sets `null`, with the same `isMounted` guard `LandingPage.tsx` uses. Render `Task Notes` followed by ` v{version}` only when `version` is a non-null string. Keep `data-testid="app-footer"`, the `<footer>` landmark and `footerStyle` unchanged. Put the version part in a `<span data-testid="app-footer-version">` so tests can assert its absence.
- Routes: none.
- State management: local component state in `AppFooter` (`string | null`), no global store.
- Design reference notes: AI freestyle (Design Reference mode NONE). The existing footer style is kept as is: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem; text format `Task Notes v{version}` resolved, `Task Notes` unresolved.

## Backend Plan
No backend changes required. `GET /api/version` already exists on main (TEST-05) and returns `{"version": "<backend/pyproject.toml version>"}`, or `{"version": "unknown"}` when package metadata is absent; CORS already allows GET from the configured origins. This item consumes it unchanged.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05; called from the frontend as `${API_BASE_URL}/api/version`)
- Request: no body, no parameters
- Response: 200 with `{"version": "0.1.0"}`; `{"version": "unknown"}` when the backend cannot resolve its own version (the frontend treats this as unresolved)

## Technology Selection
- Version fetch (`frontend/src/api/version.ts`): chose the browser's native `fetch`, the same as `notes.ts`, over adding an HTTP client dependency, because native `fetch` covers one GET with a JSON body.
- Shared base URL (`frontend/src/api/client.ts`): no stdlib call, native platform feature or installed dependency covers it. It is a two-export module made by moving existing code out of `notes.ts`, chosen over duplicating `API_BASE_URL` in `version.ts`, which would give one deployment-dependent value two sources.
- Footer loading/failure state: chose React's built-in `useState` and `useEffect` over a data-fetching library, because one mount-time request needs no cache or retry.
- No new dependency is added.

## File Manifest
### New files
- [A] frontend/src/api/client.ts: shared `API_BASE_URL` and `requestFailed`, moved from notes.ts
- [A] frontend/src/api/version.ts: `fetchBackendVersion()` client for GET /api/version, null for unresolved
- [A] frontend/src/api/version.test.ts: unit tests for fetchBackendVersion (resolved, sentinel, non-OK, malformed, network error)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: browser specs for the backend version in the footer and the unreachable-endpoint edge case
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/notes.ts: import API_BASE_URL and requestFailed from ./client, behaviour unchanged
- [A] frontend/src/components/AppFooter.tsx: fetch the backend version on mount; render `Task Notes` until resolved and on failure
- [A] frontend/src/components/AppFooter.test.tsx: mock ../api/version; assert the resolved, pending, failed and null paths
- [A] frontend/src/components/LandingPage.test.tsx: mock ../api/version and assert the mocked backend version instead of the package.json import
- [D] e2e/tests/TEST-04_page_footer.spec.ts: read the expected version from backend/pyproject.toml instead of frontend/package.json, because the footer's source changed

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: project structure, run configuration, dependencies and test infrastructure are unchanged, and `docs/DEVELOPMENT.md` already describes `GET /api/version`.

## Testing Strategy
- Unit tests (Vitest, frontend, co-located `*.test.ts(x)` per the project layout): `fetchBackendVersion` with `fetch` stubbed via `vi.stubGlobal` (resolved value, `unknown` sentinel and empty string to null, non-OK throws, missing `version` throws, network rejection propagates); `AppFooter` with `../api/version` mocked (resolved, pending, rejected, null); `LandingPage` footer assertion with the version client mocked.
  - Directory: co-located under `frontend/src/` (frontend convention); backend `backend/tests/unit/` is untouched
  - Naming: `{Module}.test.ts(x)`
- Integration tests: no new ones, because no router, repository or migration changes. The existing `test_get_version_returns_200_with_version_from_pyproject` (backend/tests/integration/test_version_integration.py) already covers the endpoint's contract and is cited for criterion 2.
  - Directory: backend/tests/integration/
- E2E tests: footer on `/` shows the backend's version (read from `backend/pyproject.toml`) against the real backend; edge case: with `**/api/version` aborted via `page.route`, the footer reads `Task Notes` with no `app-footer-version` element. TEST-04's spec is re-pointed at the backend version.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the unreachable-endpoint edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version from GET /api/version in the footer` | — |
| 2 | The version comes from one declared source, the backend at runtime via GET /api/version, not package.json | Unit | `fetchBackendVersion returns the version field from GET /api/version`, `renders the backend version once the version request resolves`, `test_get_version_returns_200_with_version_from_pyproject` | verifying it needs no navigation or interaction: which URL is called and which value is rendered are client and component behaviours; the E2E spec for criterion 1 also observes backend `0.1.0` rather than frontend `0.0.0` |
| 3 | Unresolved version (loading, unreachable, non-OK, malformed, `unknown`) renders `Task Notes` without a version, never `undefined`, `null`, `unknown` or a gap | Unit | `renders the app name without a version while the version request is pending`, `renders the app name without a version when the version request fails`, `renders the app name without a version when the backend reports no version`, `fetchBackendVersion resolves null for the unknown sentinel`, `fetchBackendVersion throws when GET /api/version responds non-OK`, `fetchBackendVersion throws when the response has no string version` | verifying it needs no navigation or interaction: each state is a rendering branch reachable by mocking the client; the E2E edge-case spec `shows the app name without a version when GET /api/version is unreachable` exercises the failure branch in a browser as well |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the backend version once the version request resolves`, `renders the app name without a version when the version request fails` | verifying it needs no navigation or interaction: the criterion itself names component tests |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Visit `/`, read `app-footer`, expect `Task Notes v` plus the version from backend/pyproject.toml | Given the backend is running, When I open the landing page, Then the footer reads "Task Notes v0.1.0" |
| 2 | Version comes from the backend at runtime | covered at Unit, see Criterion coverage; criterion 1's spec also proves backend 0.1.0 is shown, not frontend 0.0.0 | Given frontend/package.json says 0.0.0 and the backend reports 0.1.0, When I open the landing page, Then the footer shows 0.1.0 |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage; edge-case spec aborts /api/version and expects `Task Notes` with no version element | Given /api/version is unreachable, When I open the landing page, Then the footer reads "Task Notes" with no version and no "unknown" |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run it, Then the AppFooter present and absent tests pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: backend running and reachable at the frontend's `VITE_API_BASE_URL` (default http://localhost:8010), frontend running at http://localhost:5183.
1. Open http://localhost:8010/api/version in the browser → the page shows `{"version":"0.1.0"}` (the value in backend/pyproject.toml).
2. Open http://localhost:5183/ → the landing page shows the "Task Notes" heading, the note form and the note list.
3. Scroll to the bottom of the page and read the footer → it reads exactly `Task Notes v0.1.0`.

### Criterion 2: The version comes from the backend at runtime, not from package.json
Prerequisites: as for criterion 1; frontend/package.json declares `"version": "0.0.0"`.
1. Open http://localhost:5183/ and read the footer → it reads `Task Notes v0.1.0`, not `Task Notes v0.0.0`.
2. Open the browser developer tools on the Network tab and reload the page → one GET request to `/api/version` appears with status 200 and response `{"version":"0.1.0"}`.
3. Stop the backend, change `version` in backend/pyproject.toml from `0.1.0` to `0.1.1`, run `uv sync --directory backend` so the installed package metadata refreshes, then start the backend again the way it was started before (for example `uv run --directory backend uvicorn app.main:app --port 8010`) → http://localhost:8010/api/version shows `{"version":"0.1.1"}`.
4. Reload http://localhost:5183/ without rebuilding or restarting the frontend → the footer reads `Task Notes v0.1.1`. Revert backend/pyproject.toml to `0.1.0` afterwards.

### Criterion 3: An unresolved version renders the footer without it
Prerequisites: frontend running at http://localhost:5183.
1. Stop the backend so http://localhost:8010/api/version does not answer.
2. Open http://localhost:5183/ and read the footer → it reads exactly `Task Notes`, with no `v`, no `undefined`, no `null`, no `unknown` and no trailing gap; the footer is still visible.
3. In developer tools, Network tab, set throttling to "Slow 3G", start the backend again and reload the page → while the `/api/version` request is pending the footer reads `Task Notes`; when it completes it changes to `Task Notes v0.1.0`.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed.
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open frontend/src/components/AppFooter.test.tsx → it contains the tests `renders the backend version once the version request resolves` and `renders the app name without a version when the version request fails`.
