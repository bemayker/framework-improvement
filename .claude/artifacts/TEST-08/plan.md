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
<!-- Criteria 2 and 3 are restated as amended by the newest tracker comment (it overrides the description where they disagree). Criteria 5 to 7 are the comment's own explicit demands. -->
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, the backend at runtime through `GET /api/version` (amended: not `frontend/package.json` and not a build-time variable), never a string typed into the component. A frontend served against a backend of a different version shows the backend's version.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap: it reads `Task Notes · version unavailable`.
- [ ] 4. A component test asserts both paths: version present, and version absent.
- [ ] 5. Before the `GET /api/version` request resolves (loading state), the footer reads `Task Notes` alone, with no `v`, no placeholder and no trailing gap.
- [ ] 6. A `GET /api/version` endpoint returns the backend's version (already delivered on main by TEST-05; this item adds no backend code, see Plan Overview).
- [ ] 7. The plan states the backend scope explicitly rather than letting it appear in the File Manifest without comment (this section and Plan Overview).

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. ... The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by:
  (a) Source: criterion 2 is amended to the backend at runtime. `AppFooter.tsx` drops its `package.json` import and fetches `GET /api/version` through a new client module `frontend/src/api/version.ts`.
  (b) Endpoint: `GET /api/version` already exists on current main (TEST-05: `backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`, registered in `backend/app/main.py`, CORS allows GET). It returns `{"version": "<[project].version of backend/pyproject.toml>"}`, currently `0.1.0`, and is covered by `backend/tests/integration/test_version_integration.py`. Adding the endpoint again would duplicate delivered work, so this plan makes **no backend change** and states that here and in Plan Overview, as the comment asks.
  (c) Loading state, decided: `Task Notes` alone (same element, same style, no `v`, no ellipsis). Reason: the version usually lands within one request round-trip, and a spinner or "loading…" text would flicker on every page load.
  (d) Failure state, decided: `Task Notes · version unavailable`. Not a blank footer, not the word `unknown` alone. Reason: anyone reading the footer during a partial deploy needs to see that the version could not be read. A blank looks the same as "still loading", and that is the ambiguity the comment rules out. The failure state covers four cases: network error (backend unreachable), non-2xx response, a body without a non-empty string `version`, and the backend's own sentinel `"unknown"` (`version_service.UNKNOWN_VERSION`, returned when package metadata is missing). The sentinel is treated as unavailable because it is the backend saying it could not resolve its version.
  (e) Assumption: the ready state keeps TEST-04's existing text shape `Task Notes v{version}`, so TEST-04's "app name and version" footer is unchanged apart from where the number comes from.
- Note (dispatch, history only): an earlier run implemented this in PR #25 (loading `Task Notes`, failure `Task Notes · version unavailable`, client `frontend/src/api/version.ts`) and that code was reset off main. This plan reaches the same two choices on their own merits, as recorded above. Nothing from PR #25 is assumed present: current main has no `frontend/src/api/version.ts`.
- Note (dispatch, operator): "TEST-04's footer assertions may interact." → Confirmed and planned for. `e2e/tests/TEST-04_page_footer.spec.ts`, `frontend/src/components/AppFooter.test.tsx` and `frontend/src/components/LandingPage.test.tsx` all assert the footer contains `frontend/package.json`'s `version` (`0.0.0`). Once the footer shows the backend's `0.1.0`, those assertions fail. Each is updated in this item to the new source (File Manifest). TEST-04's Gherkin line 15 and manual script steps 9 and 26 tell a tester to compare against `frontend/package.json`, so they are corrected too. Otherwise they would direct a human verifier to a wrong expected value.

## Plan Overview
Frontend-only code change. The backend side that the tracker comment asks for, `GET /api/version`, already exists on main from TEST-05. **This item therefore modifies no backend file**, and that is deliberate, not an omission (criteria 6 and 7).

- New client module `frontend/src/api/version.ts` with `getBackendVersion()`. It follows the `api/notes.ts` pattern: the same `VITE_API_BASE_URL` / `http://localhost:8010` base, the request lives in the client layer, and it throws on a network error, a non-OK response, a malformed body or the `"unknown"` sentinel.
- `AppFooter.tsx` calls the client once on mount and moves through three states: `loading` → `ready(version)` or `unavailable`. It renders `Task Notes`, `Task Notes v{version}` or `Task Notes · version unavailable`. It keeps its `data-testid="app-footer"`, its `<footer>` contentinfo landmark and its style object. It guards against setting state after unmount, as `LandingPage.tsx` does.
- `LandingPage.tsx` is **not** modified. The footer is self-contained, so the description's note ("It modifies LandingPage.tsx") no longer holds. Only its test file changes, to mock the new client. That removes the code-level overlap with BUG-04 on `LandingPage.tsx` (see `shared_risks.md`).
- Existing TEST-04 tests and UAT artifacts that pin the version to `frontend/package.json` are updated to the backend source.

## Frontend Plan
- Components to create/modify: modify `frontend/src/components/AppFooter.tsx` (fetch on mount, three render states, drop the `package.json` import). Add the client `frontend/src/api/version.ts`. `LandingPage.tsx` unchanged.
- Routes: none.
- State management: local `useState` in `AppFooter` holding a discriminated union `{ status: "loading" } | { status: "ready"; version: string } | { status: "unavailable" }`, set from a `useEffect` with an `isMounted` guard. No global state.
- Rendered text, exact: loading `Task Notes`; ready `Task Notes v{version}`; unavailable `Task Notes · version unavailable` (U+00B7 middle dot, one space either side). No new test id: tests read the existing `app-footer` element's text.
- Design reference notes: AI freestyle (Design Reference mode NONE). Keep the existing footer style unchanged in all three states: fontSize 0.875rem, color #5f5f5f, marginTop 1.5rem.

## Backend Plan
No backend changes required. `GET /api/version` is already on main (TEST-05) with its router, service, schema, registration and integration tests, and CORS already allows GET from `http://localhost:5183`.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (on `VITE_API_BASE_URL`, default `http://localhost:8010`)
- Request: no body, no parameters
- Response: 200 `{"version": "0.1.0"}` (the value is `[project].version` of `backend/pyproject.toml`). The backend returns `{"version": "unknown"}` when its package metadata is missing; the frontend treats that as unavailable.
- Client contract (`frontend/src/api/version.ts`): `getBackendVersion(): Promise<string>` resolves to a non-empty version string. It rejects on a network error, a non-OK status (`Loading the version failed: {status} {statusText}`), a body whose `version` is missing, not a string or blank, and the sentinel `"unknown"`.

## Technology Selection
- Backend version source: chose the existing `GET /api/version` (TEST-05, `importlib.metadata`) over a new endpoint, because it already returns exactly what the comment asks for.
- `frontend/src/api/version.ts` client: chose the browser's native `fetch`, as `api/notes.ts` does, over adding an HTTP or data-fetching library (axios, react-query), because one GET on mount needs neither.
- Footer loading/failure state: chose React's built-in `useState`/`useEffect` over a state library or Suspense data loader, which the project does not install.
- Tests: chose the installed Vitest + Testing Library (`vi.mock`, `vi.stubGlobal("fetch")`, the pattern of `notes.test.ts`) and the installed Playwright `page.route` for the failure path, over any new mocking dependency such as msw.

## File Manifest
### New files
- [A] frontend/src/api/version.ts: client for `GET /api/version`, `getBackendVersion()` with shape and sentinel validation
- [A] frontend/src/api/version.test.ts: Vitest unit tests of the client with `fetch` stubbed (ok, non-OK, malformed body, sentinel, configured base URL)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: Playwright specs, footer shows the version the page's own `GET /api/version` returned, and shows `version unavailable` when that request is aborted
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/components/AppFooter.tsx: fetch the backend version on mount; loading, ready and unavailable render states; remove the `package.json` import
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; assert the loading, ready and unavailable paths; replace the `package.json` version assertion
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` so the page test makes no real request; replace the `package.json` version assertion with the mocked backend version
- [D] e2e/tests/TEST-04_page_footer.spec.ts: take the expected version from the page's own `GET /api/version` response instead of `frontend/package.json` (otherwise it fails: `0.0.0` against `0.1.0`)
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: line 15's expected source becomes the `GET /api/version` response
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: the prerequisite (line 9) and step 4 (line 26) compare against `GET /api/version`, not `frontend/package.json`

No lockfile changes: no dependency is added or removed. No `README.md` or `docs/DEVELOPMENT.md` edit: project structure, run configuration, dependencies and test infrastructure are unchanged. No backend file changes (Backend Plan).

## Testing Strategy
- Unit tests: `frontend/src/api/version.test.ts` (client: success, non-OK, malformed, sentinel, base URL) and `frontend/src/components/AppFooter.test.tsx` (three render states, backend value differs from package value). `LandingPage.test.tsx` keeps rendering the footer with a mocked client.
  - Directory: frontend tests sit beside their module under `frontend/src/` (project standards → Layout)
  - Naming: `{Module}.test.tsx` / `{module}.test.ts`
- Integration tests: no new ones. The endpoint is unchanged and already covered by `backend/tests/integration/test_version_integration.py` (TEST-05).
  - Directory: backend/tests/integration/
- E2E tests: the footer on the real page shows the version from the real `GET /api/version`, and the failure state when that request is aborted with `page.route`. The route matcher compares `new URL(url).pathname === "/api/version"`: a glob or substring would also catch Vite's `src/api/version.ts` module request, the trap `TEST-03_simple_note_form.spec.ts` documents. TEST-04's spec is updated to the same source.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the failure edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | Footer renders the version string on the landing page | E2E | `shows the version from GET /api/version in the landing page footer` | — |
| 2 | Version comes from the backend at runtime via GET /api/version, never typed in nor from package.json | Unit | `shows the backend version even when it differs from the frontend package version`, `returns the version the backend sent from the default base URL` | verifying the source needs no navigation: a mocked client value that differs from package.json proves the footer renders the fetched value |
| 3 | Unresolvable version renders `Task Notes · version unavailable`, never undefined/null/gap | Unit | `shows version unavailable when the version request fails`, `shows version unavailable when the backend reports the unknown sentinel`, `rejects when the response is not OK`, `rejects when the body carries no version string` | each failure mode is a client/component rule exercised by rejecting the mocked call; the browser path is additionally smoke-checked by the E2E edge spec |
| 4 | A component test asserts both paths: present and absent | Unit | `shows the backend version once GET /api/version resolves`, `shows version unavailable when the version request fails` | the criterion itself names a component test |
| 5 | Loading state reads `Task Notes` alone | Unit | `shows only the app name while the version request is pending` | a pending promise is deterministic only with a mocked client; in a browser the request resolves too fast to observe |
| 6 | GET /api/version returns the backend version | Integration | `test_get_version_returns_200_with_version_from_pyproject` | a router behaviour with no UI, already covered by TEST-05's existing integration test |
| 7 | Backend scope stated explicitly in the plan | Unit | `test_get_version_returns_200_with_version_from_pyproject` | a plan-content criterion with no runtime behaviour of its own; its only runtime claim, that the endpoint exists unchanged, is what this test proves |

E2E edge spec (Section 4's one edge case per feature): `shows version unavailable in the footer when GET /api/version is unreachable`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version | wait for the page's `GET /api/version` response, read its `version`, assert `app-footer` contains `Task Notes v{version}` | Given the app is running, When I open the landing page, Then the footer shows "Task Notes v" and the backend's version |
| 2 | Version from backend at runtime | covered at Unit, see Criterion coverage | Given the backend reports version X, When I open the page, Then the footer shows X, not the frontend package version |
| 3 | Unavailable state | edge spec: abort `/api/version` with `page.route`, assert `Task Notes · version unavailable` | Given the version endpoint is unreachable, When I open the page, Then the footer reads "Task Notes · version unavailable" |
| 4 | Component test both paths | covered at Unit, see Criterion coverage | Given the component tests, When they run, Then both present and absent paths pass |
| 5 | Loading state | covered at Unit, see Criterion coverage | Given the version request is still pending, When the page renders, Then the footer reads "Task Notes" alone |
| 6 | Endpoint returns backend version | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/version, Then I receive the pyproject version as JSON |
| 7 | Backend scope stated | covered at Integration, see Criterion coverage | Given the plan, When I read Plan Overview, Then it says no backend change is made and why |

## Manual verification plan
Common prerequisites: the stack is running (`docker compose up` from the repository root), frontend at http://localhost:5183, backend at http://localhost:8010, and Chrome with DevTools available.

### Criterion 1: The footer renders the version string on the landing page
Prerequisites: stack running.
1. Open http://localhost:5183/ → the "Task Notes" heading, the note form and a footer at the bottom of the page are shown.
2. Read the footer → it reads `Task Notes v0.1.0` (the backend's version at the time of writing).

### Criterion 2: The version comes from the backend at runtime
Prerequisites: stack running.
1. In a terminal, run `curl -s http://localhost:8010/api/version` → it prints `{"version":"0.1.0"}`.
2. Open `frontend/package.json` and read its `version` field → it is `0.0.0`, a different value.
3. Open http://localhost:5183/ → the footer reads `Task Notes v0.1.0`, the backend's value from step 1, not `0.0.0`.
4. Open DevTools → Network, reload the page, and filter on `version` → one `GET http://localhost:8010/api/version` request with status 200 is listed.

### Criterion 3: An unresolvable version shows "version unavailable"
Prerequisites: stack running, DevTools open on http://localhost:5183/.
1. In DevTools → Network, right-click the `version` request from `localhost:8010` and choose "Block request URL" → the URL is added to the Network request blocking list.
2. Reload the page → the footer reads `Task Notes · version unavailable`. It shows no `undefined`, no `null`, and nothing after a bare `v`.
3. Remove the block and reload → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: dependencies installed (`npm --prefix frontend install`).
1. From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed test and the command exits 0.

### Criterion 5: The loading state reads "Task Notes" alone
Prerequisites: stack running, DevTools open on http://localhost:5183/.
1. In DevTools → Network, set throttling to "Slow 3G" and reload → while the `version` request is pending, the footer reads `Task Notes` with no `v` after it.
2. Wait for the request to finish → the footer changes to `Task Notes v0.1.0`. Set throttling back to "No throttling".
This state is short-lived in a browser, so its authoritative check is the unit test `shows only the app name while the version request is pending` (run as in Criterion 4).

### Criterion 6: GET /api/version returns the backend's version
Not a UI behaviour. Observable check instead:
1. Run `curl -s -i http://localhost:8010/api/version` → status line `HTTP/1.1 200 OK` and body `{"version":"0.1.0"}`, matching `version = "0.1.0"` in `backend/pyproject.toml`.

### Criterion 7: The backend scope is stated in the plan
Not a UI behaviour. Observable check instead:
1. Open `.claude/artifacts/TEST-08/plan.md` → `## Plan Overview` and `## Backend Plan` both state that no backend file changes because TEST-05 already delivered `GET /api/version`.
2. Run `git diff --stat origin/main...feature/TEST-08-footer-app-version -- backend/` after the build → no backend file is listed.
