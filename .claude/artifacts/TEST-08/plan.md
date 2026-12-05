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
- [ ] 2. The version comes from a single declared source, never a string typed into the component. Amended by the tracker correction comment (below): that single source is the backend, read at runtime from `GET /api/version`, never `frontend/package.json`.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
The thread was read whole (four pages, 79 comments, no threaded replies: every `reply_count` is 0). All but two are framework notes (`mayker-dev: ...`, `[mayker-dev] Pull request opened ...`) and are not feedback. The two human comments, newest first:

- Comment (tracker, 2026-09-07, operator state reset): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #25, squash a9695cc on main). It is one of the two Arm E items again because playbook Section 4 step 3 requires the same items both times. Code revert pending: the operator reverts a9695cc (with 8794a99 and ffbfc12) on the sandbox main in one chore/* PR before the run. Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Not acted on as a scope change: it is run-state bookkeeping, not a requirement. Its precondition holds on the plan base (main @ db7ed11a): `frontend/src/components/AppFooter.tsx` still imports `version` from `package.json`, there is no `frontend/src/api/version.ts`, and TEST-04's spec still asserts the package.json version, so no TEST-08 code is on main. Its last sentence is acted on: TEST-04's footer assertions are re-pointed by this plan (File Manifest), because they become false by design.
- Comment (tracker, 2026-09-03, the correction comment): "Correction to the description before this gets built.

  The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own.

  This matters because the two can diverge in exactly the situation where knowing the version is useful: a partial deploy. A footer that reports the frontend bundle's version tells you nothing about which API you are actually talking to, which is the question anyone reads a version string to answer.

  Two consequences I want handled explicitly rather than assumed:

  The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted.
  This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by, overriding the description's criterion 2 (comment wins where the two disagree):
  - Source: the footer fetches `GET /api/version` at runtime through a new client module, `frontend/src/api/version.ts`, and shows the backend's version. `frontend/package.json` is no longer read by the footer at all.
  - Backend change, said explicitly: none is needed. `GET /api/version` already exists on main (TEST-05: `backend/app/routers/version.py`, registered in `backend/app/main.py`, answering `{"version": "<backend/pyproject.toml [project].version>"}` via `importlib.metadata`). Adding it again would register a duplicate route on the same path. The item therefore stays frontend-only with a runtime dependency on TEST-05 (already in its `feature_map.md` row as a dependency). No backend file is in the File Manifest.
  - Loading state (decision): before the fetch settles the footer reads exactly `Task Notes`, with no version element in the DOM.
  - Failure state (decision): when the version cannot be resolved the footer also reads exactly `Task Notes`, with no version element. "Cannot be resolved" means: the request rejects (backend unreachable, CORS), the response is not OK (any non-2xx), the body is not JSON or has no string `version`, the version is blank after trimming, or it is the backend's own `"unknown"` sentinel (`backend/app/services/version_service.py` `UNKNOWN_VERSION`). A blank footer was rejected because it loses the app name; a footer reading `unknown` was rejected because criterion 3 requires the footer to render without the version when it cannot be resolved, and `unknown` is the backend's placeholder, not a version. Loading and failure are deliberately identical: both mean "no version known", and a distinct failure marker would be new UI the criteria do not ask for.
  - Assumption: no client-side timeout or retry is added (not asked for; a hanging request simply leaves the loading text, which is the same text as failure).

- Merged since the last plan: n/a (fresh plan, branched from current main @ db7ed11a; no earlier plan for this item exists on this base, and the dispatch states the old remote branch is stale and irrelevant).

## Plan Overview
Frontend-only change. A new API client function `fetchBackendVersion()` calls the existing backend endpoint `GET /api/version` and returns the version string, or `null` whenever the version cannot be resolved. `AppFooter` calls it once on mount, holds the result in state, and renders `Task Notes` followed by ` v{version}` in its own element only when a version is known. The API base URL that `notes.ts` already declares moves to one shared module so both clients read the same single source (`coding_standards.md` Section 5, "one value, one source"). TEST-04's tests and UAT artifacts that assert the package.json version are re-pointed to the backend's version, since that assertion becomes false by design (backend reports `0.1.0`, frontend package is `0.0.0`).

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/apiBaseUrl.ts` (new): exports `API_BASE_URL`, resolved from `import.meta.env.VITE_API_BASE_URL` with the existing documented default `http://localhost:8010`. This is the existing value moved verbatim out of `notes.ts`, not a new value.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./apiBaseUrl` instead of declaring it. Behaviour unchanged.
  - `frontend/src/api/version.ts` (new): `fetchBackendVersion(): Promise<string | null>`. GETs `${API_BASE_URL}/api/version`; returns the trimmed `version` when the response is OK, the body parses as JSON, `version` is a string, non-blank after trim, and not `"unknown"`; returns `null` in every other case, including a rejected `fetch` and a JSON parse error (it never throws, so the footer has one code path for "absent").
  - `frontend/src/components/AppFooter.tsx` (modify): drop the `package.json` import. `useState<string | null>(null)` plus a `useEffect` that calls `fetchBackendVersion()` once with an `isMounted` guard (the same pattern `LandingPage.tsx` uses for `listNotes`). Render `<footer data-testid="app-footer">Task Notes{version !== null && <span data-testid="app-footer-version"> v{version}</span>}</footer>`, keeping `footerStyle` as is. The `APP_NAME` constant stays.
  - `frontend/src/components/LandingPage.tsx`: not modified. It already renders `<AppFooter />`; the footer fetches its own data, so the page needs no wiring.
- Routes: none.
- State management: local component state in `AppFooter` (`version: string | null`), no global store.
- Design reference notes: AI freestyle (Design Reference mode NONE). The footer keeps TEST-04's existing inline values unchanged: `fontSize 0.875rem, color #5f5f5f, marginTop 1.5rem`; the version span inherits them.

## Backend Plan
No backend changes required. The correction comment asks for `GET /api/version`; it already exists on main from TEST-05 (`backend/app/routers/version.py`, registered in `backend/app/main.py`), and CORS already allows `GET` from the frontend origin (`backend/app/main.py`, `CORS_ORIGINS` default `http://localhost:5183` in `docker-compose.yml`).

## API Integration Plan
No external API integration. The only call is to this project's own backend, defined under API Contract.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05; consumed, not changed)
- Request: no body, no parameters.
- Response: 200 with `{"version": "0.1.0"}` (value is `backend/pyproject.toml` `[project].version`; the backend answers `{"version": "unknown"}` when its package metadata is not installed).
- Client contract: `fetchBackendVersion(): Promise<string | null>` in `frontend/src/api/version.ts`; `"0.1.0"` for the response above, `null` for the `unknown` sentinel, any non-OK status, a network or CORS rejection, a non-JSON body, a missing or non-string `version`, or a blank one.

## Technology Selection
- Version fetch client (`frontend/src/api/version.ts`): chose the browser's native `fetch` over adding an HTTP library (axios, react-query), because `fetch` is what `notes.ts` already uses and covers a single GET.
- Loading and holding the version in the footer: chose React's own `useState` and `useEffect` (installed) over a data-fetching dependency, because it is one request on mount with the existing `isMounted` pattern from `LandingPage.tsx`.
- Shared API base URL (`frontend/src/api/apiBaseUrl.ts`): chose moving the existing constant into one module over duplicating `http://localhost:8010` in `version.ts`, because two copies of a deployment-dependent value is what `coding_standards.md` Section 5 forbids; Vite's own `import.meta.env` (installed) stays the configuration mechanism.
- Version source: chose the existing backend endpoint over the frontend `package.json` import or a Vite `define` build-time variable, because the correction comment requires the backend's runtime version; no new backend code is needed.
- No new dependency is added.

## File Manifest
### New files
- [A] frontend/src/api/apiBaseUrl.ts: single declared API base URL (`VITE_API_BASE_URL`, default `http://localhost:8010`), moved from `notes.ts`
- [A] frontend/src/api/version.ts: `fetchBackendVersion()` client for `GET /api/version`, returns the version or `null`
- [A] frontend/src/api/version.test.ts: Vitest unit tests for the client, with `fetch` stubbed
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: Playwright specs, footer shows the backend's version, and footer reads exactly `Task Notes` when `/api/version` fails
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./apiBaseUrl` instead of declaring it; behaviour unchanged
- [A] frontend/src/components/AppFooter.tsx: drop the `package.json` import, fetch the version on mount, render the version span only when known
- [A] frontend/src/components/AppFooter.test.tsx: replace the package.json assertion with present, absent and loading paths, `../api/version` mocked
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` and assert the footer shows the mocked version instead of the package.json one
- [D] e2e/tests/TEST-04_page_footer.spec.ts: re-point the version assertions from `frontend/package.json` to the backend's `/api/version` response
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: re-point "matches the version field of frontend/package.json" to the backend's `/api/version`
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: re-point the package.json comparison step to the backend's `/api/version`

No dependency is added or changed, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the project structure, run configuration, dependencies and test infrastructure are unchanged (`VITE_API_BASE_URL` already exists and keeps its meaning).

## Testing Strategy
- Unit tests: `fetchBackendVersion` (every resolved and unresolved case) in `frontend/src/api/version.test.ts`; `AppFooter` present, absent and loading paths in `frontend/src/components/AppFooter.test.tsx`; `LandingPage` footer wiring in `frontend/src/components/LandingPage.test.tsx`. Vitest, run by `npm --prefix frontend test`.
  - Directory: beside each module under `frontend/src/` (project layout: tests beside each component)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: not warranted. No repository, model, migration or router is added or modified (`testing_standards.md` Section 6); the consumed endpoint is already covered by TEST-05's `backend/tests/integration/test_version_integration.py`.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: criterion 1 in the browser against the real backend, plus one edge-case spec (`/api/version` aborted via `page.route`, footer reads exactly `Task Notes`). The expected version is read from the browser's own `/api/version` response (`page.waitForResponse`), so no backend URL or version string is hardcoded in the spec. TEST-04's spec is re-pointed the same way.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the backend-unreachable edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version in the landing page footer` | — |
| 2 | The version comes from a single declared source (the backend's `GET /api/version`), never a string typed into the component | Unit | `returns the version the backend reports from /api/version`, `renders the version returned by the version client` | verifying it needs no navigation or interaction: it is which URL the client calls and that the component renders the client's value, both observable with `fetch` stubbed and the client mocked |
| 3 | When the version cannot be resolved, the footer renders without it, never `undefined`, `null` or an empty gap | Unit | `renders exactly Task Notes when the version is absent`, `returns null when the backend answers non-OK`, `returns null when the request fails`, `returns null for the unknown sentinel` | verifying it needs no navigation or interaction: it is a rendering rule over a `null` client result plus the client's resolution rules; the E2E edge-case spec additionally exercises it in the browser |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version returned by the version client`, `renders exactly Task Notes when the version is absent` | the criterion itself names the component-test tier |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | The footer renders the version string on the landing page | `page.goto("/")`, wait for the `/api/version` response, assert `app-footer` contains `Task Notes v{body.version}` | Given the app and backend are running, When I open the landing page, Then the footer reads "Task Notes v" followed by the backend's version |
| 2 | Single declared source: the backend's `/api/version` | covered at Unit, see Criterion coverage | Given the backend reports version X and frontend/package.json says 0.0.0, When I open the landing page, Then the footer shows X |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage (edge-case spec `reads exactly Task Notes when the version endpoint fails` also runs) | Given the backend is stopped, When I open the landing page, Then the footer reads exactly "Task Notes" |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run it, Then the AppFooter present and absent tests pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: from the repository root, `docker compose up --build` has started `db`, `backend` and `frontend`; nothing else is bound to ports 5183 or 8010.
1. Open `http://localhost:8010/api/version` in a browser tab → the page shows `{"version":"0.1.0"}` (note the value; it is `backend/pyproject.toml` `[project].version`).
2. Open `http://localhost:5183/` → the landing page shows the "Task Notes" heading, the note form and the note list.
3. Scroll to the footer at the bottom of the page → it reads `Task Notes v0.1.0`, the same version as step 1.

### Criterion 2: The version comes from the backend's GET /api/version, never typed into the component
Prerequisites: as for criterion 1.
1. Open `frontend/package.json` → its `version` field reads `0.0.0`.
2. Open `http://localhost:5183/` and read the footer → it reads `Task Notes v0.1.0`, not `v0.0.0`, so the value is not the frontend's own package version.
3. Open the browser dev tools, Network tab, filter on `version`, and reload `http://localhost:5183/` → one `GET http://localhost:8010/api/version` request with status 200 and response `{"version":"0.1.0"}`.
4. Open `frontend/src/components/AppFooter.tsx` → it contains no version literal and no `package.json` import; the value comes from `fetchBackendVersion` in `frontend/src/api/version.ts`.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: as for criterion 1.
1. In a terminal at the repository root, run `docker compose stop backend` → the backend container stops; `http://localhost:8010/api/version` no longer answers.
2. Reload `http://localhost:5183/` and read the footer → it reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no trailing space or empty gap.
3. In dev tools, Elements tab, inspect the `<footer data-testid="app-footer">` → it contains only the text `Task Notes`, with no `app-footer-version` element.
4. Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers again, and reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the summary line reports no failed or errored test and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains `renders the version returned by the version client` (present path) and `renders exactly Task Notes when the version is absent` (absent path).
