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
- [ ] 2. The version comes from a single declared source, never a string typed into the component. Amended by the correction comment (1200230000010602, which overrides the description): that single source is the backend, read at runtime from GET /api/version; never frontend/package.json and never a build-time variable.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.
- [ ] 5. (From the correction comment 1200230000010602) The loading state is decided and recorded: before GET /api/version resolves, the footer reads exactly `Task Notes`.

## Re-Plan Feedback
Comment thread read in full: 82 comments over 4 pages (25, 25, 25, 7), none with threaded replies. 80 are framework notes (`mayker-dev:` or `[mayker-dev]`, PR-opened notices from earlier runs) and are ignored as input. Two are human comments, recorded below newest first.

- Comment (tracker, id 1200230000026429, 2026-09-07): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #25, squash a9695cc on main). It is one of the two Arm E items again because playbook Section 4 step 3 requires the same items both times. Code revert pending: the operator reverts a9695cc (with 8794a99 and ffbfc12) on the sandbox main in one chore/* PR before the run. Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Addressed by: checked against the plan base eb9841ae. The revert is in place: frontend/src/components/AppFooter.tsx reads `version` from `../../package.json` and the TEST-04 spec asserts the package.json version, so TEST-08's code is absent from main and this plan builds it from that state (latest reset d01ebdd0). The note about TEST-04's footer assertion is acted on: this plan re-points TEST-04's E2E spec, Gherkin and UAT script (File Manifest), because their package.json assertion becomes false by design.
- Comment (tracker, id 1200230000010602, 2026-09-03): "Correction to the description before this gets built.

The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own.

This matters because the two can diverge in exactly the situation where knowing the version is useful: a partial deploy. A footer that reports the frontend bundle's version tells you nothing about which API you are actually talking to, which is the question anyone reads a version string to answer.

Two consequences I want handled explicitly rather than assumed:

The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted.
This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by, point by point:
  Source: the footer fetches GET /api/version at runtime through a new client module (frontend/src/api/version.ts) and shows the backend's version; the package.json import is removed from AppFooter.tsx. This overrides the description's criterion 2 ("frontend package metadata or a build-time variable"), recorded as the amended criterion 2.
  Backend change, said explicitly: none is needed and none is planned. GET /api/version already exists on main (TEST-05: backend/app/routers/version.py, services/version_service.py, schemas/version.py, registered in backend/app/main.py, covered by backend/tests/integration/test_version_integration.py), returning `{"version": "<pyproject version>"}`, or `{"version": "unknown"}` when package metadata is missing. Adding the endpoint here would register a duplicate route. The item therefore stays frontend-only in its File Manifest, with a runtime dependency on TEST-05 (already a `depends_on` edge in feature_map.md). CORS already admits the frontend origin (DEFAULT_CORS_ORIGINS in backend/app/core/config.py, and `CORS_ORIGINS` in docker-compose.yml), so no backend config change either.
  Loading state (decided): exactly `Task Notes`, with no `v`, no placeholder word and no trailing space. Reason: the request settles in milliseconds against a reachable backend, so a "loading" word would flash; rendering nothing version-shaped also guarantees `undefined` or `null` never appear.
  Failure state (decided): exactly `Task Notes`, the same text as loading. Failure means any of: the request rejects (backend unreachable), a non-OK status, a body without a string `version`, a blank version, or the backend's own `"unknown"` sentinel. A blank footer was rejected because it loses the app name; a footer reading `unknown` was rejected because criterion 3 says the footer renders without the version when it cannot be resolved, and the backend's `"unknown"` is precisely "could not resolve". Consequence accepted and recorded: loading and failure are visually identical. Assumption: the commenter's question is answered by recording the choice, not by making failure visibly distinct; a reviewer wanting a distinct failure marker says so on the PR.
  No client-side timeout is added (scope containment: no criterion or comment asks for one); a stalled request leaves the footer at `Task Notes`, which is the recorded loading text and never a broken render.
- Assumption (no comment): the ready-state text keeps TEST-04's shape, `Task Notes v{version}`, with the version in its own element (`data-testid="app-version"`) that exists only when a version resolved.
- Assumption (no comment): the API base URL stays one value with one source (the "One value, one source" rule in coding_standards.md). It is moved out of notes.ts into a new frontend/src/api/baseUrl.ts that notes.ts and version.ts both import, rather than duplicated in version.ts. This is a two-line change to notes.ts and is the plan's only edit there (see the BUG-04 note in shared_risks.md).
- Merged since the last plan: n/a (fresh plan on plan base eb9841ae; no `[merged-since]` lines in the dispatch).

## Plan Overview
Frontend-only change. A new API client function fetches GET /api/version from the existing TEST-05 backend endpoint; AppFooter fetches it on mount and renders `Task Notes v{version}` once resolved, or exactly `Task Notes` while loading and whenever the version cannot be resolved. The API base URL moves into one shared module. Tests: unit tests for the client and the footer's states, an updated LandingPage test, a new E2E spec for the running app, and TEST-04's E2E, Gherkin and UAT artifacts re-pointed from package.json to the backend's version. LandingPage.tsx itself is not modified (the footer is self-contained).

## Frontend Plan
- Components to create/modify:
  - frontend/src/api/baseUrl.ts (new): exports `API_BASE_URL`, `import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim from notes.ts with its why-comment.
  - frontend/src/api/notes.ts (modify): import `API_BASE_URL` from `./baseUrl` instead of defining it; no behaviour change.
  - frontend/src/api/version.ts (new): `getBackendVersion(): Promise<string>` calls `${API_BASE_URL}/api/version`; throws `Loading the version failed: {status} {statusText}` on non-OK; throws when the body's `version` is not a string; otherwise returns it. Type `VersionResponse = { version: string }`.
  - frontend/src/components/AppFooter.tsx (modify): drop the package.json import; `useState<string | null>(null)` plus a mount-time `useEffect` with an `isMounted` guard (the LandingPage pattern) calling `getBackendVersion()`. A resolved value counts only when its trimmed text is non-empty and not `"unknown"` (constant `BACKEND_UNKNOWN_VERSION`, with a why-comment naming TEST-05's sentinel); a rejection or a discarded value leaves the state `null`. Render: `<footer data-testid="app-footer">Task Notes</footer>` when `null`; `Task Notes <span data-testid="app-version">v{version}</span>` when resolved. Existing `footerStyle` unchanged.
- Routes: none.
- State management: local component state in AppFooter; no shared store.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required. GET /api/version is already shipped by TEST-05 on main and is consumed as-is (see Re-Plan Feedback for the correction comment's backend question).

## API Integration Plan
No external API integration.

## API Contract
Existing internal endpoint (TEST-05), consumed unchanged:
- Method: GET
- URL: /api/version (on `API_BASE_URL`, default `http://localhost:8010`)
- Request: no body, no parameters
- Response: 200, `{"version": "0.1.0"}`; the backend answers `{"version": "unknown"}` when its package metadata is not installed, which the footer treats as unresolved.

## Technology Selection
- frontend/src/api/version.ts: chose the built-in `fetch` (the platform), following the existing notes.ts client, over adding an HTTP library such as axios or a data-fetching library; no new dependency.
- AppFooter loading and failure states: chose React's built-in `useState` and `useEffect`, already installed, over a data-fetching library or a custom hook module; the same pattern LandingPage.tsx uses.
- frontend/src/api/baseUrl.ts: no stdlib call, native platform feature or installed dependency covers sharing one constant between two modules, so it is a two-line module built here (it removes a duplicate rather than adding logic).

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: the single source of the API base URL, moved out of notes.ts
- [A] frontend/src/api/version.ts: client for GET /api/version
- [A] frontend/src/api/version.test.ts: unit tests for the version client with `fetch` stubbed
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: E2E specs for the footer's backend version and its failure state
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios for TEST-08
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script for TEST-08
- [G] .claude/artifacts/TEST-08/uat_script.md: the artifact copy of the manual UAT script

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of defining it
- [A] frontend/src/components/AppFooter.tsx: fetch the backend version at runtime; loading and failure render exactly `Task Notes`
- [A] frontend/src/components/AppFooter.test.tsx: replace the package.json assertion with the backend-version, loading and failure paths, mocking `../api/version`
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` and assert the footer shows the mocked backend version instead of the package.json version
- [D] e2e/tests/TEST-04_page_footer.spec.ts: assert the version from the page's own GET /api/version response instead of frontend/package.json
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: the footer version matches GET /api/version, not frontend/package.json; port 5173 corrected to 5183
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: same re-point and port correction (5183 frontend, 8010 backend)

No dependency is added or changed, so no lockfile changes. Neither README.md nor docs/DEVELOPMENT.md needs an edit: no project structure, run configuration, dependency or test-infrastructure change.

## Testing Strategy
- Unit tests: frontend Vitest. `version.test.ts` covers the client (happy path, non-OK, malformed body, configured base URL), in the notes.test.ts style with `fetch` stubbed. `AppFooter.test.tsx` mocks `../api/version` and covers resolved, loading, rejected, `"unknown"` sentinel and blank-version paths, and the contentinfo landmark. `LandingPage.test.tsx` mocks `../api/version` alongside `../api/notes`.
  - Directory: frontend/src/ beside each module (the project's existing frontend convention; CLAUDE.md's unit directory names the backend)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: no new ones. No backend code changes; GET /api/version is already covered by backend/tests/integration/test_version_integration.py (TEST-05).
  - Directory: backend/tests/integration/
- E2E tests: the footer shows the backend's version in the running app (version read from the page's own GET /api/version response, the TEST-03 spec's request-observing pattern, so no base URL is hard-coded); edge case: with `page.route` aborting GET /api/version, the footer reads exactly `Task Notes`. TEST-04's spec is re-pointed to the backend's version.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the failure edge case; TEST-04's scenario re-pointed.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version in the footer` | — |
| 2 | The version comes from one source, the backend's GET /api/version at runtime, never package.json or a literal | Unit | `requests GET /api/version from the default base URL and returns the version`, `renders the backend version once GET /api/version resolves`, `does not render the frontend package.json version` | verifying it needs no navigation or interaction: it is which URL the client calls and which value the component renders |
| 3 | When the version cannot be resolved, the footer renders without it | Unit | `reads exactly Task Notes when the version request fails`, `reads exactly Task Notes when the backend reports the unknown sentinel`, `reads exactly Task Notes when the backend returns a blank version`, `throws when the body has no string version` | verifying it needs no navigation or interaction: it is a rendering rule over the client's result; the E2E failure spec is an additional edge case, not the cover |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the backend version once GET /api/version resolves`, `reads exactly Task Notes when the version request fails` | the criterion names a component test itself |
| 5 | Before GET /api/version resolves, the footer reads exactly Task Notes | Unit | `reads exactly Task Notes while the version is loading` | verifying it needs no navigation or interaction: a pending mocked promise pins the state deterministically, which a browser race cannot |

Further test ids the builder writes and keeps green (not mapped to a criterion): `throws with the status and reason when the response is not OK`, `uses VITE_API_BASE_URL instead of the default when it is configured`, `is exposed as the contentinfo landmark and carries the app-footer test id`, and the E2E edge case `shows exactly Task Notes when GET /api/version fails`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version | Open `/`, wait for the page's GET /api/version response, assert `app-footer` contains `Task Notes v` plus that response's `version` | Given the app and backend are running, When I open the landing page, Then the footer reads "Task Notes v" and the backend's version |
| 2 | Version from the backend at runtime | covered at Unit, see Criterion coverage | Given the backend reports a version different from frontend/package.json, When I open the page, Then the footer shows the backend's |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage (E2E edge case aborts the request and asserts exactly `Task Notes`) | Given the backend is stopped, When I open the page, Then the footer reads exactly "Task Notes" |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run it, Then the AppFooter tests pass |
| 5 | Loading state reads Task Notes | covered at Unit, see Criterion coverage | Given /api/version has not answered yet, When the page renders, Then the footer reads exactly "Task Notes" |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: the stack is up (`docker compose up --build` from the repository root), frontend at http://localhost:5183, backend at http://localhost:8010.
1. Open http://localhost:8010/api/version in a browser tab → the body reads `{"version":"0.1.0"}` (or whatever backend/pyproject.toml's `[project].version` now holds); note that value.
2. Open http://localhost:5183/ → the landing page shows the "Task Notes" heading.
3. Scroll to the bottom of the page → the footer reads `Task Notes v0.1.0`, the version matching step 1 exactly.

### Criterion 2: The version comes from the backend at runtime, never package.json
Prerequisites: as for criterion 1.
1. Open frontend/package.json → its `version` field reads `0.0.0`.
2. Open http://localhost:5183/ and read the footer → it reads `Task Notes v0.1.0` (the backend's version from criterion 1 step 1), and `0.0.0` appears nowhere in it.
3. Open the browser dev tools Network tab and reload http://localhost:5183/ → one GET request to `http://localhost:8010/api/version` answers 200, and its response `version` is the value shown in the footer.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: the stack is up as for criterion 1.
1. Stop only the backend: `docker compose stop backend` → http://localhost:8010/api/version no longer answers.
2. Reload http://localhost:5183/ → the footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap.
3. In dev tools, inspect the footer element → it holds the text `Task Notes` and no element with `data-testid="app-version"`.
4. Start the backend again: `docker compose start backend`, then reload http://localhost:5183/ → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. In the output, find the tests `renders the backend version once GET /api/version resolves` and `reads exactly Task Notes when the version request fails` → both are listed as passed.

### Criterion 5: Before GET /api/version resolves, the footer reads exactly Task Notes
Prerequisites: the stack is up as for criterion 1.
1. Open http://localhost:5183/, then in dev tools Network tab set throttling to "Slow 3G" (or a custom profile with several seconds of latency) and reload → while the GET /api/version request is still pending, the footer reads exactly `Task Notes`.
2. Wait for the request to finish → the footer changes to `Task Notes v0.1.0` without the rest of the page moving or reloading.
3. Set throttling back to "No throttling".

## Scope changes

- 2026-12-06 Footer loading state and failure state (request rejected, non-OK, body without string version, blank version, backend "unknown" sentinel) both render exactly `Task Notes`, recorded from correction comment 1200230000010602; frontend/src/components/AppFooter.tsx. Reason: the comment asks that the choice be decided and recorded; a version-shaped placeholder would flash, and `unknown` contradicts criterion 3.
- 2026-12-06 No backend change: GET /api/version already ships from TEST-05, so only frontend files are touched (frontend/src/api/version.ts, frontend/src/api/baseUrl.ts, frontend/src/api/notes.ts, frontend/src/components/AppFooter.tsx). Reason: adding the endpoint would register a duplicate route, and CORS already admits the frontend origin.
- 2026-12-06 frontend/src/api/baseUrl.ts exports both `DEFAULT_API_BASE_URL` and `API_BASE_URL` (notes.ts held two constants, not one). Reason: one source for the base URL shared by notes.ts and version.ts, and the default stays reachable for callers that need it.
