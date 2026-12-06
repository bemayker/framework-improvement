# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What.** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Acceptance criteria**
> 1. The footer renders the version string on the landing page.
> 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component.
> 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
> 4. A component test asserts both paths: version present, and version absent.
>
> **Notes.** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.
>
> (ClickUp task 123k99ctgch, hybrid source. Amended by the stakeholder correction comment recorded under Re-Plan Feedback: the version now comes from the backend at runtime.)

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, never a string typed into the component. **As corrected by the tracker comment:** that single source is the backend's `GET /api/version`, fetched at runtime, not `frontend/package.json`.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
The thread was paged to exhaustion: the main session read the newest 50 comments, this dispatch read the next 25 and the last 9 (a further page returned 0). Every comment is posted from the same account, so a comment is classed as a bot post by its `mayker-dev:` prefix. Two comments carry no such prefix and are human; both are listed first, newest first.

- Comment (tracker, 2026-09-07, id 1200230000026429, operator note): "Reset to to do on 2026-09-07 for measured run 3 ... Code revert pending: the operator reverts a9695cc ... Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Not acted on in the plan's code because it is an operator instruction about a past state reset, not a requirement. Checked against the base: on `c57b258a` the footer still reads `frontend/package.json` (`AppFooter.tsx` line 2) and TEST-04's spec still asserts the package.json version, so the revert it waits on has landed and this plan builds from the reset state. Its note that TEST-04's footer assertion is coupled to this item is acted on: TEST-04's E2E spec and UAT artifacts are re-pointed (File Manifest).
- Comment (tracker, 2026-09-02, id 1200230000010602, the correction comment): "The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. ... Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → **Overrides criterion 2's "frontend package metadata or a build-time variable" and the description's "frontend only".** Addressed by:
  - Source: the footer fetches `GET /api/version` at runtime through a new client module `frontend/src/api/version.ts`; nothing reads `frontend/package.json` for the version any more (frontend `0.0.0` and backend `0.1.0` differ today, so the footer visibly shows the backend's).
  - Backend change, stated explicitly as asked: **the endpoint the comment asks to add already exists on main** (TEST-05: `backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`, registered in `backend/app/main.py`, CORS already allows GET from the frontend origin). Adding it again would register a duplicate route on the same path, so **this plan makes no backend change** and the File Manifest has no `[B]` entry. The item keeps a runtime dependency on TEST-05, already a declared dependency in `feature_map.md`.
  - Loading state, recorded: the footer reads exactly `Task Notes`, with no version element in the DOM. Chosen over a "loading" word (the fetch settles in milliseconds and would flash) and over a blank footer (loses the app name).
  - Failure state, recorded: when the request rejects (unreachable), answers non-2xx, returns a body with no non-blank string `version`, or returns the backend's own `"unknown"` sentinel, the footer reads exactly `Task Notes`, with no version element in the DOM. **Not blank**, because a blank footer drops the app name; **not `unknown`**, because criterion 3 says the footer renders *without* the version when it cannot be resolved, and `"unknown"` is the backend saying exactly that (`version_service.py` `UNKNOWN_VERSION`).
  - Assumption, recorded rather than asked: loading and failure render identically. The comment asks for the choice to be recorded, not for the two to differ; criterion 3 prescribes "renders without it" for the failure case, and the loading case has nothing to show either. No client-side timeout is added: a stalled request already shows the failure rendering.
- Comment (tracker, 82 `mayker-dev:` bot posts, 2026-09-02 to 2026-11-05, ids 1200230000010590 onward): PR-opened notices from earlier runs, several "Answering the correction comment". → Not acted on as requirements, because they are framework output, not stakeholder input. Read for consistency only: the most recent ones settle on the same states recorded above (loading and failure both read exactly `Task Notes`, no client timeout, TEST-04's spec re-pointed), and two earlier ones (2026-09-03, 2026-09-14) used a `Task Notes · version unavailable` marker that later runs dropped; this plan follows the later choice, for the criterion 3 reason above.

## Plan Overview
Frontend-only change against an existing backend endpoint. A new API client function `fetchAppVersion()` calls the existing `GET /api/version` and resolves to the version string, or to `null` whenever the version cannot be resolved. `AppFooter` fetches it once on mount and renders `Task Notes v{version}` when resolved, and exactly `Task Notes` while loading or when unresolved. The API base URL, today private to `api/notes.ts`, moves to one shared module so both clients read the same value (coding_standards.md Section 5, one value one source). `LandingPage.tsx` itself does not change (it already renders `<AppFooter />`); its test mocks the new client. TEST-04's E2E spec and UAT artifacts, which assert the package.json version, are re-pointed to the backend's version because their assertion becomes false by design.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/apiBaseUrl.ts` (new): exports `API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, the one source of the backend base URL, with the existing documented default moved here unchanged.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./apiBaseUrl` instead of defining it; behaviour unchanged (`notes.test.ts` keeps passing unmodified).
  - `frontend/src/api/version.ts` (new): `export async function fetchAppVersion(): Promise<string | null>`. Calls `fetch(\`${API_BASE_URL}/api/version\`)`. Returns the trimmed `version` when the response is OK and the body's `version` is a non-blank string other than `"unknown"`; returns `null` on a rejected fetch, a non-OK status, a body that is not JSON or lacks a usable `version`, or the `"unknown"` sentinel. Never throws, so the component has a single branch. Typed response `type VersionResponse = { version: string }`, no `any`. The `"unknown"` literal is a named constant with a comment pointing at the backend's `UNKNOWN_VERSION`.
  - `frontend/src/components/AppFooter.tsx` (modify): drop the `package.json` import; `useState<string | null>(null)` plus a `useEffect` calling `fetchAppVersion()` once, with an `isMounted` guard (the pattern `LandingPage.tsx` already uses). Renders `<footer data-testid="app-footer">Task Notes</footer>` and, only when the version is resolved, appends ` v` plus `<span data-testid="app-version">{version}</span>` so the unresolved state has no version element and no trailing space or `v`. Keeps the `<footer>` element (contentinfo landmark) and the existing style object unchanged.
- Routes: none.
- State management: local component state in `AppFooter`; no context, no store.
- Design reference notes: AI freestyle (Design Reference mode NONE). The existing footer style is kept exactly as is: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem; the version renders inline in the same text style.

## Backend Plan
No backend changes required. Stated explicitly per the correction comment: the backend endpoint it asks for, `GET /api/version`, already ships on main from TEST-05 (`backend/app/routers/version.py`, registered in `backend/app/main.py`, CORS allowing GET from `http://localhost:5183`), so this item consumes it and adds no backend file.

## API Integration Plan
No external API integration. (The footer consumes this project's own backend; the contract is below.)

## API Contract
- Method: GET
- URL: `{VITE_API_BASE_URL, default http://localhost:8010}/api/version` (existing, TEST-05)
- Request: no body, no parameters.
- Response: 200 with `{"version": "0.1.0"}`; the backend answers `{"version": "unknown"}` when its package metadata is not installed (never a 500). The client reads only `version`, so an additive field (TEST-09 plans a build-commit field on this slice) does not break it.

## Technology Selection
- Version fetch (`frontend/src/api/version.ts`): chose the platform `fetch`, as `api/notes.ts` already does, over adding an HTTP client library (axios, ky) or a data-fetching library (react-query, SWR), because one GET on mount needs neither retries, caching nor deduplication.
- Loading and failure handling in `AppFooter`: chose React's built-in `useState` and `useEffect`, already installed, over a new hook library; the `isMounted` guard follows `LandingPage.tsx`.
- Shared base URL (`frontend/src/api/apiBaseUrl.ts`): chose a module exporting the existing `import.meta.env` read (Vite, already installed) over duplicating the default in `version.ts`; no stdlib or dependency alternative applies, it is three lines moved.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/apiBaseUrl.ts: single source of the backend base URL (VITE_API_BASE_URL with the existing documented default)
- [A] frontend/src/api/version.ts: fetchAppVersion() client for GET /api/version, resolving to the version or null
- [A] frontend/src/api/version.test.ts: unit tests for the client (resolved, non-OK, rejected fetch, unusable body, unknown sentinel, configured base URL)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: footer shows the backend's version; footer shows only the app name when /api/version fails
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios, one per criterion plus the failure edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/notes.ts: import API_BASE_URL from ./apiBaseUrl instead of defining it; behaviour unchanged
- [A] frontend/src/components/AppFooter.tsx: fetch the version at runtime; render Task Notes v{version} when resolved, exactly Task Notes while loading or unresolved; drop the package.json import
- [A] frontend/src/components/AppFooter.test.tsx: mock ../api/version; assert the present path, the absent path (null), the loading path and the landmark
- [A] frontend/src/components/LandingPage.test.tsx: mock ../api/version and assert the footer shows the mocked version; drop the package.json import
- [D] e2e/tests/TEST-04_page_footer.spec.ts: re-point the version assertions from frontend/package.json to the version the page's own /api/version response carries
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: the version step now matches the backend's GET /api/version, not frontend/package.json
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: prerequisite and step 4 compare against the backend's GET /api/version, not frontend/package.json

`frontend/src/components/LandingPage.tsx` is not modified: it already renders `<AppFooter />`, and the fetch lives in the footer. `README.md` and `docs/DEVELOPMENT.md` need no edit: no project structure, run configuration, dependency or test infrastructure changes (the footer's runtime dependency on the backend uses the existing VITE_API_BASE_URL wiring). No lockfile changes: no dependency is added.

## Testing Strategy
- Unit tests (Vitest, co-located, `frontend/src/**`):
  - `frontend/src/api/version.test.ts`: stubs global `fetch` as `notes.test.ts` does, so the real client body runs: resolved version, non-OK status, rejected fetch, body without a usable `version` (missing, non-string, blank), the `"unknown"` sentinel, and `VITE_API_BASE_URL` resolution (asserting the resolved URL, not the fallback literal, per coding_standards.md Section 5).
  - `frontend/src/components/AppFooter.test.tsx`: mocks `../api/version`; present path, absent path, loading path, landmark and test id.
  - `frontend/src/components/LandingPage.test.tsx`: mocks `../api/version` alongside `../api/notes`; the footer on the page shows the mocked version.
  - Directory: co-located beside the module (the frontend's existing convention; CLAUDE.md's unit directory is the backend's)
  - Naming: `{Module}.test.tsx` / `{module}.test.ts`
- Integration tests: not warranted. No repository, model, migration or endpoint is added or changed (testing_standards.md Section 6); `GET /api/version` keeps its existing coverage in `backend/tests/integration/test_version_integration.py`.
  - Directory: backend/tests/integration/ (no new file)
- E2E tests: criterion 1 only (the real browser-to-backend chain), plus one edge-case spec for the failure rendering using `page.route` to abort `/api/version`. Expected values are read from the page's own `/api/version` response (`page.waitForResponse`), so no host or port is hardcoded in the spec. TEST-04's spec is re-pointed the same way.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the failure edge case.
  - Directory: e2e/uat/scenarios/ (Gherkin), e2e/uat/scripts/ (manual script)

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend's version in the landing page footer` | — |
| 2 | The version comes from a single declared source (the backend's GET /api/version, per the correction), never a string typed into the component | Unit | `returns the version the backend reports from /api/version`, `requests /api/version from VITE_API_BASE_URL when it is configured`, `renders the version the version client resolves next to the app name` | verifying it needs no navigation or interaction: it is which URL the client calls and that the footer renders whatever the client returns (an arbitrary test value, not a literal in the component) |
| 3 | When the version cannot be resolved, the footer renders without it rather than undefined, null or an empty gap | Unit | `returns null when the response is not OK`, `returns null when the request fails`, `returns null when the body carries no usable version`, `returns null for the backend's unknown sentinel`, `renders exactly the app name when the version cannot be resolved`, `renders exactly the app name while the version is loading` | verifying it needs no navigation or interaction: it is the client's normalisation rule and the component's rendering of null (exact text content, no app-version element) |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version the version client resolves next to the app name`, `renders exactly the app name when the version cannot be resolved` | the criterion itself names the component tier |

The E2E edge-case spec `shows only the app name when /api/version is unavailable` exercises criterion 3 in the browser as well; criterion 3's covering tier stays Unit.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Go to `/`, capture the page's `/api/version` response, assert `app-footer` contains `Task Notes v{response.version}` | Given the app and backend are running, When I open the landing page, Then the footer reads "Task Notes v" followed by the backend's version |
| 2 | Version from a single declared source (backend) | covered at Unit, see Criterion coverage | Given the frontend's package.json says 0.0.0 and the backend reports 0.1.0, When I open the landing page, Then the footer shows 0.1.0 |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage (edge spec aborts `/api/version` and asserts exact text `Task Notes`) | Given the backend is stopped, When I open the landing page, Then the footer reads exactly "Task Notes" |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter tests, Then the present and absent tests pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: from the repository root, `docker compose up --build` has started `db`, `backend` and `frontend`; nothing else is bound to ports 5183 or 8010.
1. Open `http://localhost:8010/api/version` in a browser tab → the page shows `{"version":"0.1.0"}` (or whatever `backend/pyproject.toml` `[project].version` now says; note it).
2. Open `http://localhost:5183/` → the landing page shows the "Task Notes" heading, the note form, and a footer at the bottom.
3. Read the footer text → it reads `Task Notes v0.1.0`, the version noted in step 1.

### Criterion 2: The version comes from a single declared source (the backend), never a string typed into the component
Prerequisites: same stack as Criterion 1.
1. Open `frontend/package.json` → its `version` is `0.0.0`.
2. Open `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`, not `v0.0.0`: the version is the backend's.
3. Open browser dev tools, Network tab, reload `http://localhost:5183/` → one GET request to `http://localhost:8010/api/version` answering 200 with body `{"version":"0.1.0"}`.
4. Open `frontend/src/components/AppFooter.tsx` → it contains no version literal and no `package.json` import; the version comes from `fetchAppVersion` in `frontend/src/api/version.ts`.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: same stack as Criterion 1.
1. Run `docker compose stop backend` → the backend container stops.
2. Reload `http://localhost:5183/` → the footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap.
3. In dev tools Elements, inspect the footer (`data-testid="app-footer"`) → it holds only the text `Task Notes` and no element with `data-testid="app-version"`.
4. Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers again, reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed test and the command exits 0.
2. Read the reported test titles → they include `renders the version the version client resolves next to the app name` and `renders exactly the app name when the version cannot be resolved`.
3. Run `npx playwright test e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` with the stack from Criterion 1 running → the run passes: no failed test on its summary line, exit code 0.
