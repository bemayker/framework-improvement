# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What:** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Acceptance criteria**
> 1. The footer renders the version string on the landing page.
> 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component.
> 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
> 4. A component test asserts both paths: version present, and version absent.
>
> **Notes:** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, never a string typed into the component. Per the correction comment below, that single declared source is the backend's `GET /api/version` response, read at runtime.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. This matters because the two can diverge in exactly the situation where knowing the version is useful: a partial deploy. A footer that reports the frontend bundle's version tells you nothing about which API you are actually talking to, which is the question anyone reads a version string to answer. Two consequences I want handled explicitly rather than assumed: The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: this comment overrides the description's "frontend package metadata or a build-time variable" wording of criterion 2. The footer fetches `GET /api/version` at runtime through a new client module (`frontend/src/api/version.ts`) and shows the backend's version, never `frontend/package.json`'s. Decisions recorded, as the comment asks:
  - **Backend change: none needed, stated here explicitly.** `GET /api/version` already exists on main (TEST-05: `backend/app/routers/version.py`, `schemas/version.py`, `services/version_service.py`, registered in `backend/app/main.py`, with unit and integration tests). Adding it again would register a duplicate route on the same path. The item therefore stays frontend-only in its File Manifest, with a runtime dependency on TEST-05's endpoint; TEST-05 is already an upstream of TEST-08 in `feature_map.md`.
  - **Loading state:** the footer reads exactly `Task Notes` (no version element in the DOM). Chosen over a "loading" word because the request settles in milliseconds and a word would flash, and rendering nothing version-shaped is what guarantees `undefined`/`null` never appear.
  - **Failure state** (backend unreachable, non-2xx, non-JSON or wrong-shape body, a blank version, or the backend's own `"unknown"` sentinel): the footer reads exactly `Task Notes`, identical to loading. A blank footer was rejected because it loses the app name TEST-04 shipped; a footer reading `unknown` was rejected because criterion 3 says the footer renders *without* the version when it cannot be resolved, and `"unknown"` is the backend's placeholder, not a version.
  - **Ready state:** the footer reads `Task Notes v{version}`, the version in its own `data-testid="app-version"` element, matching TEST-04's existing visible format.
  - **Knock-on, handled explicitly:** TEST-04's E2E spec, Gherkin scenario and manual UAT script assert the `frontend/package.json` version, which becomes false by design; they are re-pointed to the backend's `/api/version` response (File Manifest, `[D]` and `[G]`).
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #25, squash a9695cc on main). ... Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Not acted on: an operator note about resetting the sandbox state, not a requirement on the feature. Its premise holds on the plan base (main at 07d1ef9b): `AppFooter.tsx` still imports the version from `package.json`, so the work is not already on main.
- Assumption (no comment covers it): no request timeout or retry is added to the version client. The existing notes client has neither, coding standards Section 4 is scoped to external APIs, and a stalled request leaves the footer in the loading state, which already reads exactly like the failure state (`Task Notes`), so criterion 3 holds without one.
- Merged since the last plan: n/a (fresh plan, no existing plan.md on this item; branched from current main 07d1ef9b).

## Plan Overview
Frontend only. A new typed client module `frontend/src/api/version.ts` calls the backend's existing `GET /api/version` and returns the version string, throwing on any unusable answer. `AppFooter.tsx` drops its `package.json` import, fetches the version on mount through that client, and renders `Task Notes` until (and unless) a usable version arrives, then `Task Notes v{version}`. The API base URL, today private to `frontend/src/api/notes.ts`, moves into one shared module `frontend/src/api/baseUrl.ts` so both clients read the same single value. Component, client and E2E tests cover both paths; TEST-04's tests and UAT artifacts that asserted the `package.json` version are re-pointed to the backend's answer.

**`LandingPage.tsx` is NOT modified by this item** (shared-risk note for BUG-04): the footer owns its own fetch, so the page that renders `<AppFooter />` is unchanged. Only its test file, `frontend/src/components/LandingPage.test.tsx`, changes (it must mock the new version client and stop asserting the `package.json` version).

## Frontend Plan
- Components to create/modify:
  - `frontend/src/components/AppFooter.tsx` (modify): remove `import { version } from "../../package.json"`. Hold `version: string | null` in `useState(null)`. In a mount `useEffect`, call `fetchBackendVersion()`; on resolve set the state (guarded by an `isMounted` flag, the pattern `LandingPage.tsx` already uses); on reject leave it `null`. Render `<footer data-testid="app-footer">Task Notes{version !== null && <span data-testid="app-version"> v{version}</span>}</footer>` so the footer's text content is exactly `Task Notes` with no version and exactly `Task Notes v{version}` with one: no trailing space, no `undefined`, no `null`. Keep the `APP_NAME` constant, the `contentinfo` landmark and the existing `footerStyle` unchanged.
  - `frontend/src/api/version.ts` (new): `fetchBackendVersion(): Promise<string>` requests `${API_BASE_URL}/api/version`; throws when the request rejects, the response is not OK, the body is not JSON, `version` is not a string, is blank after trim, or equals the backend's sentinel `"unknown"`. Exports a `VersionResponse` type `{ version: string }` matching `backend/app/schemas/version.py`.
  - `frontend/src/api/baseUrl.ts` (new): `export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010";` moved verbatim from `notes.ts`, so the deployment-dependent base URL has one source (coding standards Section 5).
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./baseUrl` instead of declaring it; no behaviour change (its existing `notes.test.ts`, including the `VITE_API_BASE_URL` override test, must stay green unchanged).
- Routes: none.
- State management: local `useState` inside `AppFooter`; no global state.
- Design reference notes: AI freestyle (Design Reference mode NONE). Keep TEST-04's existing footer values unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem; the version span inherits them with no style of its own.

## Backend Plan
No backend changes required. The `GET /api/version` endpoint the correction comment asks for already exists on main from TEST-05 (router, schema, service, registration in `backend/app/main.py`, unit and integration tests); this item consumes it and adds nothing to it.

## API Integration Plan
No external API integration. The only call is to this project's own backend (see API Contract).

## API Contract
- Method: GET
- URL: `{VITE_API_BASE_URL or http://localhost:8010}/api/version` (existing, TEST-05)
- Request: no body, no parameters.
- Response: 200 with JSON body `{"version": "0.1.0"}` (the value is `[project].version` of `backend/pyproject.toml` as installed; the backend returns `{"version": "unknown"}` when its package metadata is missing, which this client treats as unresolved).
- CORS: the backend already allows GET from the configured frontend origin (`backend/app/main.py`), so no change.

## Technology Selection
- Version fetch: chose the browser's native `fetch` (already used by `notes.ts`) over adding an HTTP client library, because a single GET needs nothing more.
- `frontend/src/api/version.ts`: no stdlib call, native platform feature or installed dependency resolves the backend's version for the UI, so a ten-line client module is built here, following the `notes.ts` client pattern.
- `frontend/src/api/baseUrl.ts`: chose moving the existing constant into a shared module over duplicating it in `version.ts`, so the base URL keeps one source.
- Footer loading/ready state: chose React's built-in `useState` and `useEffect` (installed) over a data-fetching library such as React Query, which this project does not install.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: the single API base URL constant, moved out of notes.ts
- [A] frontend/src/api/version.ts: typed client for GET /api/version, throws on any unusable answer
- [A] frontend/src/api/version.test.ts: client unit tests with a stubbed fetch
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: Playwright specs for version present and endpoint failure
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios per criterion plus the failure edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: the artifact copy of the manual UAT script

### Modified files
- [A] frontend/src/components/AppFooter.tsx: fetch the backend version on mount, render it only when resolved, drop the package.json import
- [A] frontend/src/components/AppFooter.test.tsx: mock the version client; assert the present, loading and failure paths
- [A] frontend/src/components/LandingPage.test.tsx: mock the version client; assert the footer shows the mocked backend version instead of the package.json one
- [A] frontend/src/api/notes.ts: import API_BASE_URL from ./baseUrl instead of declaring it
- [D] e2e/tests/TEST-04_page_footer.spec.ts: re-point the version assertions from frontend/package.json to the backend's /api/version response
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: the version now matches the backend's GET /api/version, not frontend/package.json
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: compare the footer to the backend's /api/version answer instead of frontend/package.json

No dependency is added or changed, so no lockfile is touched. README.md and docs/DEVELOPMENT.md need no edit: the project structure, run configuration, dependencies and test infrastructure are unchanged. `frontend/src/components/LandingPage.tsx` is deliberately absent from this manifest.

## Testing Strategy
- Unit tests: the version client (`version.test.ts`, fetch stubbed with `vi.stubGlobal` as `notes.test.ts` does) and the footer component (`AppFooter.test.tsx`, `../api/version` mocked with `vi.mock`); `LandingPage.test.tsx` adjusted so the page test mocks the version client too.
  - Directory: co-located under `frontend/src/` (frontend convention, project standards Layout)
  - Naming: `{Module}.test.ts(x)` beside the module
- Integration tests: none added. The integration tier is enabled, but this item changes no router, repository or model; the endpoint it consumes is already covered by `backend/tests/integration/test_version_integration.py` (TEST-05).
  - Directory: backend/tests/integration/
- E2E tests: the landing page footer shows the version the real backend reports; and the edge case, the footer renders only `Task Notes` when `/api/version` answers 500 (stubbed with `page.route`, so the browser still drives the real page). TEST-04's spec is re-pointed to the backend's version.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the failure edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page. | E2E | `shows the version the backend reports in the landing page footer` | — |
| 2 | The version comes from a single declared source (the backend's GET /api/version), never a string typed into the component. | Unit | `requests GET /api/version from the default base URL and returns the version`, `uses VITE_API_BASE_URL instead of the default when it is configured`, `shows the backend version once it resolves` | Verifying it needs no navigation or interaction: it is a source-of-value rule, proven by the client requesting /api/version and the component rendering whatever value the mocked client returns. |
| 3 | When the version cannot be resolved, the footer renders without it rather than showing undefined, null or an empty gap. | Unit | `shows only the app name when the version request fails`, `shows only the app name while the version is loading`, `throws when the response is not OK`, `throws when the body has no usable version`, `throws when the backend reports the unknown sentinel` | Verifying it needs no navigation or interaction: each failure mode is a client rule or a component render state, reached directly by mocking the client; the E2E edge-case spec re-checks the 500 case in the browser. |
| 4 | A component test asserts both paths: version present, and version absent. | Unit | `shows the backend version once it resolves`, `shows only the app name when the version request fails` | Verifying it needs no navigation or interaction: the criterion is itself a component-test requirement. |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Open `/`, wait for the GET /api/version response, assert `app-footer` contains `Task Notes v` plus the response's `version` | Given the app and backend are running, When I open the landing page, Then the footer reads "Task Notes v" followed by the backend's version |
| 2 | Version comes from one declared source | covered at Unit, see Criterion coverage | Given the backend reports version X, When I open the landing page, Then the footer shows X, not frontend/package.json's version |
| 3 | Unresolved version is omitted | covered at Unit, see Criterion coverage; edge-case spec stubs /api/version to 500 and asserts the footer text is exactly `Task Notes` and `app-version` is absent | Given the version endpoint fails, When I open the landing page, Then the footer reads exactly "Task Notes" |
| 4 | Component test covers both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run AppFooter.test.tsx, Then the present and absent tests pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page.
Prerequisites: the stack is running from the repository root with `docker compose up -d --build` (frontend on http://localhost:5183, backend on http://localhost:8010).
1. Open `http://localhost:8010/api/version` in a browser tab → the page shows JSON like `{"version":"0.1.0"}`; note the value.
2. Open `http://localhost:5183/` → the landing page shows the "Task Notes" heading, the note form and, at the bottom, the footer.
3. Read the footer → it reads `Task Notes v0.1.0`, the same value as step 1.

### Criterion 2: The version comes from a single declared source, never a string typed into the component.
Prerequisites: as Criterion 1.
1. Open `frontend/package.json` and read its `version` field → it is `0.0.0`, different from the backend's `0.1.0`.
2. Open `http://localhost:5183/` and read the footer → it shows `v0.1.0` (the backend's value), not `v0.0.0`.
3. Open `frontend/src/components/AppFooter.tsx` → it contains no version literal and no `package.json` import; the value comes from `fetchBackendVersion` in `frontend/src/api/version.ts`.

### Criterion 3: When the version cannot be resolved, the footer renders without it.
Prerequisites: the stack is running as in Criterion 1.
1. Stop only the backend: `docker compose stop backend` → `http://localhost:8010/api/version` no longer answers.
2. Reload `http://localhost:5183/` → the footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap.
3. Open the browser dev tools Elements panel and inspect the footer → there is no element with `data-testid="app-version"` inside it.
4. Start the backend again: `docker compose start backend`, then reload `/` → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths: version present, and version absent.
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root run `npm --prefix frontend test -- AppFooter.test.tsx version.test.ts` → the run passes: its summary line reports no failed test and the command exits 0.
2. Read the test titles in the output → it lists `shows the backend version once it resolves` and `shows only the app name when the version request fails`.
