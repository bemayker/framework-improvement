# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> Footer shows the app version (ClickUp task 123k99ctgch).
>
> Acceptance criteria:
> 1. The footer renders the version string on the landing page.
> 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component.
> 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
> 4. A component test asserts both paths: version present, and version absent.
>
> Notes: Frontend only, under frontend/src/. It modifies LandingPage.tsx, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.
>
> Tracker comment (newest, overrides the description where they disagree): the version must come from the backend at runtime via GET /api/version, not from package.json at build time; the footer gets a recorded loading state and failure state; the backend change must be named in the plan.

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, never a string typed into the component. As amended by the tracker comment: that source is the backend, read at runtime from GET /api/version (whose own single source is `[project].version` in backend/pyproject.toml), not the frontend package metadata.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own." → Addressed by: the footer no longer imports frontend/package.json; it fetches GET /api/version through a new typed client (frontend/src/api/version.ts) and renders the `version` field of the response. Criterion 2 is read as amended: the single declared source is the backend's pyproject version, resolved at runtime. The E2E spec asserts the footer against the page's own /api/version response, so it proves the "backend's version, not its own" property on every run (today frontend/package.json says 0.0.0 and backend/pyproject.toml says 0.1.0, so the two already diverge).
- Comment (tracker), same comment, "Add a GET /api/version endpoint" → Not acted on as a new endpoint, because it already exists on main: TEST-05 delivered backend/app/routers/version.py, backend/app/services/version_service.py and backend/app/schemas/version.py, registered in backend/app/main.py, returning `{"version": "<pyproject version>"}` with 200 and covered by backend/tests/integration/test_version_integration.py. Adding a second endpoint would duplicate it. This plan therefore makes NO backend edit; the backend dependency the comment asks for is satisfied by existing code, consumed read-only. Also deliberate: TEST-09 is planned concurrently and may extend that endpoint's response with a `commit` field, so editing it here would collide; the frontend client reads only `version` and ignores every other field.
- Comment (tracker), same comment, "This adds a backend change to what the description frames as a frontend-only item. Say so in the plan" → Addressed by: stated here and in `## Backend Plan`. The item is no longer frontend-only in its runtime dependency (the footer now needs the backend to be reachable to show a version), but it carries no backend file change because the endpoint already exists. No backend path is in the File Manifest, and that absence is intentional, not an omission.
- Comment (tracker), same comment, loading and failure states → Decided and recorded: (a) before GET /api/version resolves, the footer renders the app name alone, exactly `Task Notes`, with no placeholder, no spinner, no "v" and no trailing space; (b) if /api/version is unreachable, returns a non-2xx status, or returns a body with no usable version, the footer renders the same `Task Notes` alone. The choice is the blank-version footer, NOT a footer reading `unknown`. Reason: criterion 3 says the footer "renders without it" when the version cannot be resolved, and a literal `unknown` is a version-shaped string that answers nothing; it also matches the loading state, so a failed fetch causes no second visual change. A request that never settles leaves the footer in the loading state, which looks identical to failure, so no client-side timeout is added.
- Assumption: the backend's own sentinel counts as "cannot be resolved". backend/app/services/version_service.py answers `{"version": "unknown"}` (UNKNOWN_VERSION) when the distribution metadata is missing. The frontend client maps that value, an empty string, and a missing or non-string `version` to `null`, so the footer shows `Task Notes` alone rather than `Task Notes vunknown`. This couples the client to one backend constant; it is named as a constant in the client with a comment pointing at version_service.py.
- Assumption: LandingPage.tsx is NOT modified. The description's note says this item modifies LandingPage.tsx, but the footer is already its own component (AppFooter.tsx, rendered by LandingPage.tsx), so the fetch lives inside AppFooter and LandingPage.tsx needs no change. This is a recorded deviation from the description's note and it removes the LandingPage.tsx overlap the scheduler flagged with BUG-04 and TEST-10. LandingPage.test.tsx IS modified (it asserts the old package.json version and must mock the new client).
- Assumption: the API base URL is extracted into one module (frontend/src/api/config.ts) that both notes.ts and the new version.ts import, rather than copying `http://localhost:8010` and the `VITE_API_BASE_URL` lookup into a second file. A second copy of a deployment-dependent value is what coding_standards.md Section 5 forbids ("one value, one source"). notes.ts changes only its import; its behaviour and its tests are unchanged.
- Assumption: the TEST-04 E2E spec (e2e/tests/TEST-04_page_footer.spec.ts) is modified although TEST-04 is complete. It reads frontend/package.json and asserts that version in the footer, which this item's corrected criterion now makes false (0.0.0 against the backend's 0.1.0). Its version assertions are re-pointed at the backend version from the page's /api/version response; its other assertions (app name, contentinfo landmark, heading and subtitle, mobile viewport) are untouched.
- Assumption: no retry and no backoff on the version fetch. coding_standards.md Section 4 governs external APIs; this is the project's own backend, and the existing notes client sets the precedent of one attempt that throws on non-OK. A failed fetch degrades to the recorded failure state, which is harmless.

## Plan Overview
Switch the footer's version source from the frontend bundle (frontend/package.json, build time) to the backend (GET /api/version, runtime). A new typed client `fetchBackendVersion()` calls the existing endpoint and returns the version string or `null`; AppFooter fetches it once on mount and renders `Task Notes v{version}` when present and `Task Notes` alone while loading, on failure, or when the backend reports no usable version. The API base URL moves into a shared module so both clients read one source. Frontend only in its file changes; the backend endpoint already exists (TEST-05) and is consumed unchanged. Three existing tests that asserted the package.json version are updated, and a new E2E spec plus UAT artifacts cover the feature.

## Frontend Plan
- Components to create/modify:
  - frontend/src/api/config.ts (new): exports `API_BASE_URL`, resolved as `import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim from notes.ts.
  - frontend/src/api/notes.ts (modify): drop its private `DEFAULT_API_BASE_URL` and `API_BASE_URL`; import `API_BASE_URL` from `./config`. No behaviour change.
  - frontend/src/api/version.ts (new): `fetchBackendVersion(): Promise<string | null>`. Calls `fetch(`${API_BASE_URL}/api/version`)`. Non-OK response: throws `Loading the version failed: {status} {statusText}` (same shape as notes.ts `requestFailed`). OK response: reads the JSON body as `unknown`, returns `body.version` when it is a non-empty string other than the backend sentinel `"unknown"`, otherwise `null`. Reads only `version`; any other field (TEST-09's planned `commit`) is ignored. Type `VersionResponse = { version: string }` declared for the documented contract, the runtime check guards the unexpected shape. Network errors propagate as the rejected `fetch` promise.
  - frontend/src/components/AppFooter.tsx (modify): remove `import { version } from "../../package.json"`. Add `useState<string | null>(null)` and a mount-time `useEffect` that calls `fetchBackendVersion()`, sets the result on success, leaves `null` on rejection, and guards against setting state after unmount (the `isMounted` pattern LandingPage.tsx already uses). Render `{APP_NAME}` followed by ` v{version}` only when `version !== null`, so the absent path yields exactly `Task Notes`. Keep `data-testid="app-footer"`, the `<footer>` element (contentinfo landmark) and `footerStyle` unchanged.
  - frontend/src/components/LandingPage.tsx: NOT modified (see Re-Plan Feedback).
- Routes: none.
- State management: local component state in AppFooter (`version: string | null`, initial `null`). No global store, no context.
- Design reference notes: AI freestyle (Design Reference mode NONE). The existing footer styling is kept exactly: fontSize 0.875rem, color #5f5f5f, marginTop 1.5rem; text `Task Notes v{version}` when present, `Task Notes` when loading, failed or unresolved.

## Backend Plan
No backend changes required.

The tracker comment asks for a backend endpoint, so this is stated explicitly rather than left to the manifest: GET /api/version already exists on main (TEST-05: backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, registered in backend/app/main.py) and returns the backend's pyproject version at runtime. This item consumes it read-only. TEST-09, planned concurrently, owns any change to that endpoint's response; this plan adds no backend file, so it does not collide with TEST-09, BUG-01 or any item that edits backend/app/main.py.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (on `API_BASE_URL`, default http://localhost:8010, overridden by `VITE_API_BASE_URL`)
- Request: no body, no query parameters
- Response: 200 with `{"version": "0.1.0"}`. Existing contract from TEST-05, unchanged by this item. The client reads only `version`; a response that also carries other fields (for example a `commit` string added by TEST-09) is accepted unchanged. `{"version": "unknown"}` is the backend's own unresolved sentinel and is treated by the client as no version.
- Client result: `fetchBackendVersion()` resolves to the version string, or to `null` for a missing, non-string, empty or `"unknown"` version; it rejects on a non-2xx status or a network error. AppFooter treats a rejection the same as `null`.

## Technology Selection
- frontend/src/api/version.ts (version client): chose the browser's native `fetch` over adding a client library (axios, react-query), because one GET with no caching, retry or auth needs nothing more and notes.ts already sets that precedent; no new dependency.
- Version state in AppFooter: chose React's built-in `useState` and `useEffect` over a data-fetching library or a global store, because one value fetched once on mount needs neither.
- Response validation in version.ts: chose a hand-written `typeof` check on one field over a schema library (zod is not installed), because one string field is a two-line check.
- frontend/src/api/config.ts (shared API base URL): chose moving the existing `import.meta.env.VITE_API_BASE_URL` lookup (Vite's native env mechanism) into its own module over duplicating it in version.ts, because a second copy of a deployment-dependent value is what the configuration rule forbids; no stdlib or dependency alternative is involved.
- e2e/helpers/backendVersion.ts (E2E helper): chose Playwright's built-in `page.waitForResponse` over a separate API request fixture, because reading the version off the page's own /api/version response asserts exactly what the footer was given, with no second request.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/config.ts: single source for `API_BASE_URL` (VITE_API_BASE_URL with the http://localhost:8010 default), moved out of notes.ts
- [A] frontend/src/api/version.ts: typed client `fetchBackendVersion()` for GET /api/version, returning the version string or null
- [A] frontend/src/api/version.test.ts: Vitest unit tests for the version client with `fetch` stubbed (URL, success, unusable-version cases, extra fields ignored, non-OK throw)
- [D] e2e/helpers/backendVersion.ts: helper that waits for the page's GET /api/version response (exact pathname match, not a substring, so the Vite module src/api/version.ts is not caught) and returns its `version`
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: E2E spec, footer shows the backend version on the landing page, and renders `Task Notes` alone when /api/version is aborted
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios, one per criterion plus the unreachable-backend edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from this plan's Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script that build-feature writes alongside it

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./config` instead of declaring it; no behaviour change
- [A] frontend/src/components/AppFooter.tsx: drop the package.json import; fetch the backend version on mount; render the version only when resolved
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; replace the package.json assertion with the version-present and version-absent paths (pending, rejected, null)
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` and assert the footer shows the mocked backend version instead of the package.json version
- [D] e2e/tests/TEST-04_page_footer.spec.ts: stop reading frontend/package.json; its version assertions use the backend version from the page's /api/version response via e2e/helpers/backendVersion.ts

frontend/src/components/LandingPage.tsx is deliberately not in this manifest. No backend file is in this manifest (GET /api/version already exists). No dependency changes, so no lockfile entry. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure (the footer simply needs the backend that docker compose already starts).

## Testing Strategy
- Unit tests: the version client (URL built from the shared base URL, success, null for missing, non-string, empty and `"unknown"` versions, extra fields ignored, throw on non-OK) and the AppFooter component (version present; absent while pending, after rejection, after null). LandingPage.test.tsx keeps its existing coverage with the new client mocked.
  - Directory: frontend/src/ (components/*.test.tsx beside each component, api/*.test.ts beside each client, per project standards)
  - Naming: {Module}.test.tsx and {module}.test.ts
- Integration tests: not warranted. No backend code is added or modified; GET /api/version is already covered by backend/tests/integration/test_version_integration.py, which this item leaves untouched.
  - Directory: backend/tests/integration/
- E2E tests: footer shows the backend version on the landing page (criterion 1), plus one edge-case spec with /api/version aborted via `page.route` (footer renders exactly `Task Notes`). TEST-04's spec is updated to stop asserting the frontend package version.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the unreachable-backend edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version from GET /api/version in the footer on the landing page` | — |
| 2 | The version comes from a single declared source (amended: the backend, at runtime), never a string typed into the component | Unit | `renders the version the backend reports`, `requests the version from the configured API base URL`, `returns the version the backend sent` | verifying it needs no navigation or interaction: it is which source the component and client read, proven by rendering a mocked backend value that differs from frontend/package.json and by the client's request URL |
| 3 | When the version cannot be resolved, the footer renders without it, never `undefined`, `null` or an empty gap | Unit | `renders the app name alone while the version request is pending`, `renders the app name alone when the version request fails`, `renders the app name alone when the backend reports no usable version`, `returns null when the response carries no usable version` | verifying it needs no navigation or interaction: it is a render rule over three client outcomes, each set directly by a mock; the E2E edge-case spec additionally exercises the aborted-request path in a browser |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version the backend reports`, `renders the app name alone when the version request fails` | the criterion itself names a component test: these are the two AppFooter tests in frontend/src/components/AppFooter.test.tsx |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Open `/`, take `version` from the page's own GET /api/version response via e2e/helpers/backendVersion.ts, assert `app-footer` contains `Task Notes v{version}`. Edge case: `page.route` aborts /api/version, assert footer text is exactly `Task Notes` | Given the backend is running, When I open the landing page, Then the footer reads Task Notes v followed by the backend's version |
| 2 | Single declared source (the backend at runtime) | covered at Unit, see Criterion coverage | Given the backend reports a version different from frontend/package.json, When I open the landing page, Then the footer shows the backend's version |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage (E2E edge-case spec also exercises it) | Given GET /api/version is unreachable, When I open the landing page, Then the footer reads exactly Task Notes with no undefined, null or dangling v |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend unit suite, When I run the AppFooter tests, Then both the version-present and version-absent tests pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: the stack is up from the repo root with `docker compose up -d` (services db, backend on http://localhost:8010, frontend on http://localhost:5183); backend/pyproject.toml declares version 0.1.0.
1. Open http://localhost:5183/ in a browser → the landing page shows the heading Task Notes, the note form and the note list.
2. Scroll to the bottom of the page and read the footer → it reads exactly `Task Notes v0.1.0`.
3. Open DevTools, Network tab, reload the page and select the request whose path is /api/version → status 200, response body `{"version":"0.1.0"}` (an extra `commit` field is fine if TEST-09 has merged), and the footer's version equals that `version` value.

### Criterion 2: The version comes from a single declared source, never typed into the component
Prerequisites: same stack as Criterion 1.
1. Open frontend/package.json → its `version` is `0.0.0`.
2. Open http://localhost:5183/ and read the footer → it reads `Task Notes v0.1.0`, not `Task Notes v0.0.0`, so the footer shows the backend's version and not the frontend bundle's.
3. Run `curl http://localhost:8010/api/version` from a terminal → it prints `{"version":"0.1.0"}` (possibly with a `commit` field), the same value the footer shows.
4. Open frontend/src/components/AppFooter.tsx → it contains no import of package.json and no version literal such as `0.1.0`; the version comes from `fetchBackendVersion` in frontend/src/api/version.ts.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: same stack as Criterion 1, Chrome or Edge with DevTools.
1. Open http://localhost:5183/, open DevTools, Network tab, right-click any request and choose Block request URL, then edit the pattern to `*/api/version` → the pattern appears in the Network request blocking panel, enabled.
2. Reload the page and read the footer → it reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, and no extra space after the name.
3. Remove the block pattern and reload → the footer reads `Task Notes v0.1.0` again.
4. In the Network panel, set throttling to Slow 3G and reload while watching the footer → while /api/version is pending the footer reads `Task Notes`, then changes to `Task Notes v0.1.0` once the response arrives. Reset throttling to No throttling.

### Criterion 4: A component test asserts both paths: version present, and version absent
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repo root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed test and the command exits 0.
2. In the output, find the tests `renders the version the backend reports` and `renders the app name alone when the version request fails` → both are listed as passed.
