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
<!-- Criterion 2 is amended and criterion 5 added by the newest tracker comment (see Re-Plan Feedback). A comment overrides the description where they disagree. -->
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. (amended by tracker comment) The version comes from the backend at runtime: the footer fetches `GET /api/version` and shows the backend's version. It is never typed into the component and never read from `frontend/package.json`; a frontend bundle built against an older backend shows the backend's version, not its own.
- [ ] 3. When the version cannot be resolved (endpoint unreachable, non-2xx answer, malformed body, empty string, or the backend's own `unknown` sentinel), the footer renders without it rather than showing `undefined`, `null`, `unknown` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.
- [ ] 5. (added by tracker comment) The footer's loading state is decided and recorded: before the fetch resolves, the footer shows the app name only (`Task Notes`), exactly like the failure state, and gains ` v{version}` when the fetch succeeds.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. [...] The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. [...] This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: criterion 2 rewritten to the runtime backend source; `frontend/src/api/version.ts` fetches the endpoint and `AppFooter.tsx` renders its answer. The package.json import is removed from the footer.
- Comment (tracker), "Add a GET /api/version endpoint" part → not acted on as new work, because the endpoint already exists on main at the plan base 864ddf0b: TEST-05 delivered `backend/app/routers/version.py` (`GET /api/version` returning `{"version": "<[project].version of backend/pyproject.toml>"}`, currently `0.1.0`, read from installed package metadata by `backend/app/services/version_service.py`), registered in `backend/app/main.py`, with integration tests in `backend/tests/integration/test_version_integration.py`. CORS already allows `GET` from `http://localhost:5183`. **So the backend change the comment expected is zero files: this item stays frontend-only in its File Manifest, and that is a finding, not an omission.** The item does now *depend* on the backend at runtime, which it did not before; that dependency is the real change and is recorded here and under Backend Plan.
- Comment (tracker), loading and failure states → Addressed by criterion 5 and criterion 3. Decision: **both the loading state and the failure state render `Task Notes` with no version and no placeholder** (not blank, not `unknown`, not `loading...`). Reason: a blank footer would remove the app name TEST-04 shipped, and `unknown` is indistinguishable to a reader from a real version string while the backend is merely slow. The version span is absent from the DOM until a usable version arrives, so there is no empty gap. The backend's own `unknown` sentinel (returned when package metadata is missing) is treated as unresolved for the same reason.
- Consequence the comment did not name: the correction contradicts TEST-04's completed criterion ("the version string from `frontend/package.json`", `docs/issues/TEST-04.md`). Frontend `package.json` says `0.0.0` and the backend says `0.1.0`, so TEST-04's E2E spec and the footer assertion in `LandingPage.test.tsx` would fail once this lands. Both are modified in this plan to assert the backend's version; TEST-04's package.json criterion is superseded by this comment, recorded here rather than silently.
- Concurrent context (dispatch, not a comment): TEST-09 is planning a build-commit addition to the same version endpoint. This plan reads only the `version` field and ignores any extra field, so an additive TEST-09 change is compatible; a rename or removal of `version` would break this footer and is flagged in `shared_risks.md`.

## Plan Overview
Frontend-only change, under the amended criteria. A new API client module `frontend/src/api/version.ts` fetches `GET /api/version` from the same configured base URL the notes client uses (extracted to one shared module so the value has one source). `AppFooter.tsx` drops its `package.json` import, fetches the version on mount and renders `Task Notes v{version}` once resolved, and `Task Notes` alone while loading or when the version cannot be resolved. `LandingPage.tsx` is **not** modified (the footer owns its own fetch), which keeps this item off the file BUG-04 is expected to edit. Tests: client unit tests, component tests for present, absent and loading paths, the existing LandingPage and TEST-04 tests re-pointed from package.json to the backend version, and one new E2E spec that checks the real browser-to-backend path (cross-origin, so only a browser proves it).

## Frontend Plan
- Components to create/modify:
  - `frontend/src/components/AppFooter.tsx` (modify): remove `import { version } from "../../package.json"`; hold `version: string | null` in `useState`, start `null`; in `useEffect` call `fetchBackendVersion()` with an `isMounted` guard (the pattern `LandingPage.tsx` already uses), set the state on success, leave it `null` on rejection. Render `{APP_NAME}` always, and only when `version` is non-null render `<span data-testid="app-version"> v{version}</span>`. Keep `data-testid="app-footer"`, the `<footer>` landmark and `footerStyle` unchanged.
  - `frontend/src/api/version.ts` (new): `fetchBackendVersion(): Promise<string>` calls `${API_BASE_URL}/api/version`; throws on a non-OK response, on a body whose `version` is not a non-empty string, and on the `unknown` sentinel, so the component has one failure path. Leading `//` comment explaining why it exists, per project standards.
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL` (`import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`), moved out of `notes.ts` so both clients share one source (`coding_standards.md` Section 5, one value one source).
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./baseUrl` instead of defining it; no behaviour change.
- Routes: none.
- State management: local `useState` in `AppFooter`; no global state.
- Design reference notes: AI freestyle. The existing footer style is kept as-is (`fontSize 0.875rem`, `color #5f5f5f`, `marginTop 1.5rem`); the version text is inline in the same style, preceded by one space and `v`.

## Backend Plan
No backend changes required.

`GET /api/version` already exists on main (TEST-05), returns `{"version": str}` from the backend's own package metadata, needs no database, and is already allowed by CORS for the frontend origin. The tracker comment's "add a backend change" is therefore satisfied by the existing endpoint; this item gains a runtime dependency on the backend, not a backend diff.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (on the backend base URL, `VITE_API_BASE_URL`, default `http://localhost:8010`)
- Request: no body, no parameters
- Response: `200` with JSON `{"version": "0.1.0"}`. The frontend reads only `version` and ignores any additional field (TEST-09 may add one). Treated as unresolved: network error, non-2xx status, `version` missing, not a string, empty, or equal to `unknown`.

## Technology Selection
- Version fetch: chose the native `fetch` API over an HTTP library, matching `frontend/src/api/notes.ts`; no HTTP library is installed and none is needed.
- Footer loading and data state: chose React's built-in `useState` and `useEffect` over a data-fetching library; only `react` and `react-dom` are installed and one GET on mount needs nothing more.
- Shared base URL module (`frontend/src/api/baseUrl.ts`): no stdlib, platform or installed alternative applies; it is a three-line move of the existing constant so the version client does not duplicate a deployment-dependent value.
- E2E backend-version helper (`e2e/helpers/backendVersion.ts`): chose Playwright's built-in `request` fixture over Node `fetch` or a new dependency; it is already installed with `@playwright/test`.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: single source of the backend base URL (`VITE_API_BASE_URL`, default `http://localhost:8010`), shared by the notes and version clients
- [A] frontend/src/api/version.ts: `fetchBackendVersion()` client for `GET /api/version`, throwing on every unresolved case
- [A] frontend/src/api/version.test.ts: unit tests for the version client with `fetch` stubbed (resolved version, non-OK, malformed body, empty string, `unknown` sentinel, configured base URL)
- [D] e2e/helpers/backendVersion.ts: reads the running backend's version through Playwright's `request` fixture, shared by the TEST-04 and TEST-08 specs
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: browser spec, the footer shows the version the running backend reports, and shows `Task Notes` alone when `/api/version` is aborted
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios per criterion plus one edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/AppFooter.tsx: drop the package.json import; fetch the backend version on mount; render `Task Notes v{version}` when resolved, `Task Notes` alone while loading or unresolved; version in a `data-testid="app-version"` span
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; replace the package.json version test with present, absent (rejected client) and loading (pending client) tests
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` (resolved `0.1.0`); re-point the footer test from the package.json version to the mocked backend version
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of defining it locally; no behaviour change
- [D] e2e/tests/TEST-04_page_footer.spec.ts: replace the `frontend/package.json` version expectation with the backend version from `e2e/helpers/backendVersion.ts` (TEST-04's package.json criterion is superseded, see Re-Plan Feedback)

No dependency manifest changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the change adds no project structure, run configuration, dependency or test infrastructure (the E2E already runs against the backend at `VITE_API_BASE_URL`). `frontend/src/components/LandingPage.tsx` is deliberately not modified. No backend file is modified.

## Testing Strategy
- Unit tests: the version client (`frontend/src/api/version.test.ts`, `fetch` stubbed like `notes.test.ts`) and the footer component (`AppFooter.test.tsx`, `../api/version` mocked), covering resolved, rejected and pending paths; `LandingPage.test.tsx` keeps passing with the client mocked.
  - Directory: co-located beside the module under `frontend/src/` (project standards, Layout and Naming); CLAUDE.md's unit directory `backend/tests/unit/` gets nothing, there is no backend change.
  - Naming: `{Module}.test.tsx` / `{module}.test.ts`
- Integration tests: no new integration test. The endpoint's integration coverage already exists (`backend/tests/integration/test_version_integration.py`) and no backend code changes; one sentence per `testing_standards.md` Section 6: no router, repository or model is added or modified.
  - Directory: backend/tests/integration/
- E2E tests: criterion 1 only, the real browser-to-backend path (cross-origin, which only a browser proves), plus one edge-case spec with `/api/version` aborted via `page.route`. TEST-04's spec is re-pointed to the backend version.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus one edge case (backend unreachable).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the version the running backend reports in the landing page footer` | — |
| 2 | The version comes from the backend at runtime via GET /api/version, never typed in or read from package.json | Unit | `renders the version returned by the backend client, not the frontend package version`, `returns the version from GET /api/version on the default base URL` | verifying the source needs no navigation or interaction: it is which client the component calls and what it renders, provable with a mocked client returning a value distinct from package.json |
| 3 | When the version cannot be resolved, the footer renders without it (no undefined, null, unknown or gap) | Unit | `renders the app name without a version when the backend version cannot be fetched`, `throws when the backend answers with the unknown sentinel`, `throws when the response is not OK` | verifying it needs no navigation or interaction: it is a rejected-promise rendering branch and client validation rules; the E2E edge-case spec exercises it in a browser as well |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version returned by the backend client, not the frontend package version`, `renders the app name without a version when the backend version cannot be fetched` | the criterion is itself a component test requirement |
| 5 | Loading state: before the fetch resolves the footer shows `Task Notes` with no version | Unit | `renders the app name without a version while the backend version is loading` | verifying it needs no navigation or interaction: it is the render before a pending promise settles, which a browser cannot hold deterministically |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Read the backend version with the `request` fixture, `page.goto("/")`, expect `app-version` to contain it | Given the backend is running, When I open the landing page, Then the footer reads "Task Notes v" followed by the backend's version |
| 2 | Version comes from the backend at runtime | covered at Unit, see Criterion coverage | Given the backend reports 0.1.0 and the frontend package says 0.0.0, When I open the landing page, Then the footer shows v0.1.0 |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage; E2E edge case aborts `/api/version` and expects `Task Notes` with no `app-version` | Given the backend is stopped, When I open the landing page, Then the footer reads "Task Notes" and nothing else |
| 4 | Component test covers both paths | covered at Unit, see Criterion coverage | Given the frontend tests, When I run the AppFooter tests, Then they pass |
| 5 | Loading state shows the app name only | covered at Unit, see Criterion coverage | Given a slow backend, When the page first renders, Then the footer reads "Task Notes" until the version arrives |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: the stack is running (`docker compose up -d` from the repo root), backend on `http://localhost:8010`, frontend on `http://localhost:5183`.
1. Open `http://localhost:8010/api/version` in a browser tab → the page shows `{"version":"0.1.0"}` (note the value).
2. Open `http://localhost:5183/` → the landing page shows the heading `Task Notes`.
3. Scroll to the bottom of the page → the footer reads `Task Notes v0.1.0`, matching the value from step 1.

### Criterion 2: The version comes from the backend at runtime, not from package.json
Prerequisites: as for criterion 1.
1. Open `frontend/package.json` and read its `"version"` field → it reads `0.0.0`.
2. Open `http://localhost:5183/` and read the footer → it reads `Task Notes v0.1.0`, not `v0.0.0`.
3. Open the browser devtools Network tab and reload `http://localhost:5183/` → a `GET` request to `http://localhost:8010/api/version` appears with status `200`.
4. Open `frontend/src/components/AppFooter.tsx` → it contains no version string literal and no `package.json` import.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: the stack is running as above.
1. Run `docker compose stop backend` from the repo root → the command reports the backend container stopped.
2. Open `http://localhost:5183/` and hard-reload → the footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `null`, no `unknown` and no trailing space.
3. Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers, and reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` from the repo root → the run passes: its summary line reports no failed test and the command exits 0, and the output lists the tests `renders the version returned by the backend client, not the frontend package version` and `renders the app name without a version when the backend version cannot be fetched`.

### Criterion 5: Loading state shows the app name only
Prerequisites: the stack is running as above.
1. Open `http://localhost:5183/` with devtools open, Network tab, throttling set to `Slow 3G`, and reload → while the `api/version` request is pending, the footer reads `Task Notes` with no version.
2. Wait for the `api/version` request to complete → the footer changes to `Task Notes v0.1.0` without the page reloading.
3. Reset throttling to `No throttling`.
