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
- [ ] 2. The version comes from a single declared source, never a string typed into the component. As corrected by the tracker comment below, that single source is the backend's `GET /api/version`, fetched at runtime, never `frontend/package.json`.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. This matters because the two can diverge in exactly the situation where knowing the version is useful: a partial deploy. A footer that reports the frontend bundle's version tells you nothing about which API you are actually talking to, which is the question anyone reads a version string to answer. Two consequences I want handled explicitly rather than assumed: The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: this comment overrides criterion 2's "frontend package metadata or a build-time variable" wording, so the footer fetches `GET /api/version` at runtime through a new client module `frontend/src/api/version.ts` and never reads `frontend/package.json`. **Backend change: none.** The endpoint the comment asks to add already exists on main (TEST-05: `backend/app/routers/version.py`, registered in `backend/app/main.py`, answering `{"version": "<backend/pyproject.toml version>"}` or the sentinel `"unknown"`). Adding it again would register a second route on the same path, so the item stays frontend-only in files and gains a runtime dependency on TEST-05 (already on the map row's `depends_on`). **Recorded states, decided rather than defaulted:** ready reads exactly `Task Notes v{version}`; loading reads exactly `Task Notes`; failure reads exactly `Task Notes`. Failure is any of: network error or unreachable backend, a non-2xx status, a body that is not JSON, a `version` that is missing, not a string or blank after trimming, and the backend's own `"unknown"` sentinel. In loading and failure the version element is absent from the DOM. A blank footer was rejected because it loses the app name and reads as a rendering bug; a footer reading `unknown` was rejected because criterion 3 says the footer renders *without* the version when it cannot be resolved, and because `unknown` is the backend's own sentinel, so showing it would present a misconfiguration as a version. Loading and failure are deliberately identical: a stalled request then never leaves a visibly wrong footer, so the client needs no timeout of its own. Knock-on, handled explicitly: TEST-04's E2E spec and UAT artifacts assert the `frontend/package.json` version, which becomes false by design; they are re-pointed to the backend's response (File Manifest).
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #25, squash a9695cc on main). It is one of the two Arm E items again because playbook Section 4 step 3 requires the same items both times. Code revert pending: the operator reverts a9695cc (with 8794a99 and ffbfc12) on the sandbox main in one chore/* PR before the run. Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Not acted on as scope: it is an operator note about sandbox state, not a requirement. Its precondition was checked against the code instead: on the plan base (1c058b8b) `frontend/src/components/AppFooter.tsx` still imports `version` from `package.json` and no `frontend/src/api/version.ts` exists, so no earlier TEST-08 build is present and this plan starts from TEST-04's footer.
- Merged since the last plan: n/a (fresh plan, branched from current main at 1c058b8b; no earlier plan.md for TEST-08 on this checkout).

## Plan Overview
Frontend only. A new API client `frontend/src/api/version.ts` fetches `GET /api/version` from the backend and returns a usable version string or throws. `AppFooter.tsx` stops importing `package.json`, fetches the version on mount and renders `Task Notes` plus, once resolved, a `v{version}` element; on loading or failure it renders `Task Notes` alone. The API base URL that `notes.ts` declares today moves into one shared module `frontend/src/api/baseUrl.ts` so both clients read one source (`coding_standards.md` Section 5, one value, one source). `LandingPage.tsx` needs no change: it already renders `<AppFooter />`. Tests: client unit tests, component tests for both paths, the existing `LandingPage` test re-pointed to the mocked client, one new E2E spec, and TEST-04's spec re-pointed from `package.json` to the backend's response.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim from `notes.ts`.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./baseUrl` and drop its own `DEFAULT_API_BASE_URL`/`API_BASE_URL` constants. Behaviour unchanged.
  - `frontend/src/api/version.ts` (new): `export async function getAppVersion(): Promise<string>`. Calls `fetch(`${API_BASE_URL}/api/version`)`; throws `Error("Loading the version failed: {status} {statusText}")` on a non-OK response; parses JSON (a parse failure propagates as a throw); throws `Error("Version unavailable")` when `version` is not a string, is blank after `trim()`, or equals the sentinel `"unknown"`; otherwise returns the trimmed string. The sentinel is a named constant `UNKNOWN_VERSION_SENTINEL = "unknown"` with a comment naming `backend/app/services/version_service.py` as its origin.
  - `frontend/src/components/AppFooter.tsx` (modify): remove the `package.json` import. `useState<string | null>(null)` plus a `useEffect` that calls `getAppVersion()` once on mount, sets the value on success, leaves it `null` on any rejection, and guards against setting state after unmount (the `isMounted` pattern `LandingPage.tsx` already uses). Render: `<footer data-testid="app-footer" style={footerStyle}>{APP_NAME}{version !== null && <span data-testid="app-footer-version"> v{version}</span>}</footer>`. Text content is exactly `Task Notes v{version}` when ready and exactly `Task Notes` otherwise; nothing version-shaped, no separator and no trailing space is rendered without a version.
  - `frontend/src/components/LandingPage.tsx`: no change (it already renders `<AppFooter />`; the description's note that it is modified is superseded because the fetch lives in the footer).
- Routes: none.
- State management: local component state in `AppFooter` (`string | null`); no global store.
- Design reference notes: AI freestyle (Design Reference mode NONE). Keep TEST-04's existing footer style unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem; the version span inherits it.

## Backend Plan
No backend changes required. `GET /api/version` already exists (TEST-05) and is consumed as-is; CORS already allows `GET` from the frontend origin.

## API Integration Plan
No external API integration. The only call is this project's own backend endpoint, specified under API Contract.

## API Contract
- Method: GET
- URL: `{VITE_API_BASE_URL or http://localhost:8010}/api/version` (existing, TEST-05)
- Request: no body, no parameters.
- Response: 200 with `{"version": "0.1.0"}` (the value of `[project].version` in `backend/pyproject.toml`), or `{"version": "unknown"}` when the backend's distribution metadata is not installed. The frontend treats `"unknown"`, a blank or non-string `version`, a non-JSON body, a non-2xx status and a network error all as "cannot be resolved".

## Technology Selection
- Version fetch in `frontend/src/api/version.ts`: chose the platform `fetch` already used by `notes.ts` over adding a request library or a data-fetching hook library, because one GET needs nothing more.
- Version state in `AppFooter`: chose React's built-in `useState`/`useEffect` over a state library, because it is one component-local value.
- Shared base URL `frontend/src/api/baseUrl.ts`: no stdlib call, native feature or installed dependency covers sharing one constant between two client modules, so it is a three-line module built here; chosen over duplicating the constant in `version.ts`, which would give one deployment-dependent value two sources.
- Footer render: plain JSX conditional over a CSS `:empty` or visibility trick, because the version element must be absent from the DOM, not hidden.
- No new dependency is added.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: the single declaration of the backend base URL, shared by the notes and version clients
- [A] frontend/src/api/version.ts: `getAppVersion()` client for GET /api/version, rejecting unusable answers and the "unknown" sentinel
- [A] frontend/src/api/version.test.ts: unit tests for the version client with `fetch` stubbed
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: E2E spec for the footer showing the backend's version, plus the failure edge case
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios per acceptance criterion plus an edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script build-feature writes

### Modified files
- [A] frontend/src/api/notes.ts: import API_BASE_URL from ./baseUrl instead of declaring it
- [A] frontend/src/components/AppFooter.tsx: drop the package.json import, fetch the version at runtime, render it only when resolved
- [A] frontend/src/components/AppFooter.test.tsx: mock ../api/version and assert the present, loading and absent paths
- [A] frontend/src/components/LandingPage.test.tsx: mock ../api/version and assert the footer shows the mocked backend version instead of package.json's
- [D] e2e/tests/TEST-04_page_footer.spec.ts: re-point the two version assertions from frontend/package.json to the version the page's own GET /api/version response carries
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: the version now matches GET /api/version, not frontend/package.json
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: the version comparison step reads GET /api/version instead of frontend/package.json

No dependency manifest changes, so no lockfile is regenerated. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure (the new modules sit in the existing `frontend/src/api/` folder).

## Testing Strategy
- Unit tests: the version client (`frontend/src/api/version.test.ts`, `fetch` stubbed as in `notes.test.ts`): OK answer, non-OK status, unusable body (missing, non-string, blank), the "unknown" sentinel; plus the existing `notes.test.ts` must keep passing unchanged after the base-URL move. Component tests (`AppFooter.test.tsx`, `../api/version` mocked): version present, loading, version absent. `LandingPage.test.tsx` re-pointed to the mocked client.
  - Directory: co-located with the component or module under `frontend/src/` (the project's frontend convention; `CLAUDE.md`'s unit directory `backend/tests/unit/` is the backend's)
  - Naming: `{Module}.test.ts` / `{Component}.test.tsx`
- Integration tests: not warranted. No repository, model, migration or endpoint is added or changed; `GET /api/version` keeps TEST-05's existing integration coverage.
  - Directory: backend/tests/integration/
- E2E tests: one spec for criterion 1 against the running stack, which waits for the page's own `GET /api/version` response (the `page.waitForResponse` pattern TEST-03's spec uses), reads its `version`, and asserts the footer reads `Task Notes v{that version}`; plus one edge-case spec that aborts `/api/version` with `page.route` and asserts the footer reads exactly `Task Notes` with no `app-footer-version` element. TEST-04's spec is re-pointed the same way.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the backend-unreachable edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the version the backend reports in the landing page footer` | — |
| 2 | The version comes from a single declared source (GET /api/version), never a string typed into the component | Unit | `requests GET /api/version from the default base URL and returns the version`, `shows the version the backend reports once it resolves` | verifying it needs no navigation or interaction: it is the client's request target and the component rendering exactly the value the mocked client returns |
| 3 | When the version cannot be resolved, the footer renders without it, never undefined, null or an empty gap | Unit | `renders without the version when it cannot be resolved`, `throws when the body carries no usable version`, `throws on the backend's unknown sentinel`, `throws with the status and reason when the response is not OK` | verifying it needs no navigation or interaction: it is a render branch and a response-validation rule; the E2E edge spec `renders the footer without a version when /api/version fails` adds a browser check on top |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `shows the version the backend reports once it resolves`, `renders without the version when it cannot be resolved` | the criterion itself names a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Wait for the GET /api/version response, read its version, assert `app-footer` reads `Task Notes v{version}` | Given the stack is running, When I open the landing page, Then the footer reads "Task Notes v" followed by the version GET /api/version returns |
| 2 | Single declared source | covered at Unit, see Criterion coverage | Given the backend reports version X, When I open the landing page, Then the footer shows X and not frontend/package.json's version |
| 3 | Renders without the version when unresolved | covered at Unit; edge spec aborts /api/version and asserts exactly "Task Notes" | Given the backend is stopped, When I open the landing page, Then the footer reads exactly "Task Notes" with no "undefined", "null", "unknown" or trailing "v" |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run AppFooter.test.tsx, Then the present and absent tests pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: from the repository root, `docker compose up --build` has started `db`, `backend` (port 8010) and `frontend` (port 5183).
1. In a terminal run `curl -s http://localhost:8010/api/version` → it prints `{"version":"0.1.0"}` (the `version` in `backend/pyproject.toml`); note the value.
2. In a browser open `http://localhost:5183/` → the landing page shows the "Task Notes" heading, the note form and, at the bottom, the footer.
3. Read the footer → it reads exactly `Task Notes v0.1.0`, the value from step 1.

### Criterion 2: The version comes from GET /api/version, never a string typed into the component
Prerequisites: the stack from Criterion 1 is running and the landing page is open.
1. Open the browser dev tools, Network tab, filter on `version`, and reload `http://localhost:5183/` → one `GET http://localhost:8010/api/version` request answers 200 with `{"version":"0.1.0"}`.
2. Open `frontend/package.json` and read its `version` → it reads `0.0.0`, which differs from the backend's `0.1.0`.
3. Compare with the footer → the footer reads `Task Notes v0.1.0`, the backend's value, not `0.0.0`.
4. Open `frontend/src/components/AppFooter.tsx` → it contains no version literal and no `package.json` import; the version arrives through `getAppVersion` from `frontend/src/api/version.ts`.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: the stack from Criterion 1 is running.
1. Run `docker compose stop backend` → the backend container stops; `curl -s http://localhost:8010/api/version` now fails to connect.
2. Reload `http://localhost:5183/` → the page renders; the footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `null`, no `unknown` and no trailing space or gap.
3. In dev tools Elements, inspect the `<footer data-testid="app-footer">` → it holds only the text `Task Notes`; there is no `data-testid="app-footer-version"` element.
4. Run `docker compose start backend`, wait until `curl -s http://localhost:8010/api/version` answers again, and reload the page → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed test and the command exits 0, and the output lists `shows the version the backend reports once it resolves` and `renders without the version when it cannot be resolved`.
2. From the repository root, with the stack running, run `npx playwright test e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` → the run passes: no failed test on its summary line, exit code 0.
