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

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, never a string typed into the component. Per the correction comment below, that single source is the backend's version, read at runtime from `GET /api/version` (which TEST-05 resolves from `backend/pyproject.toml` package metadata), not `frontend/package.json`.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
<!-- Tracker thread read in full (81 comments over four pages, newest first). 79 begin with "mayker-dev:" or "[mayker-dev]" and are ignored as framework notes; the two human comments are recorded below, newest first. -->
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #25, squash a9695cc on main). [...] Code revert pending: the operator reverts a9695cc [...] Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Addressed by: not acted on as scope, because it is an operator state note, not a requirement. The current code was read at plan base 4c935303: `AppFooter.tsx` imports `version` from `package.json` and no `frontend/src/api/version.ts` exists, so the earlier build is absent and this plan builds the feature from TEST-04's footer. Its observation that TEST-04's footer assertions depend on this item is honoured: those assertions are re-pointed (File Manifest).
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. [...] Two consequences I want handled explicitly rather than assumed: The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: this comment overrides criterion 2's "frontend package metadata or a build-time variable" wording and the description's "frontend only". The footer fetches `GET /api/version` at runtime and shows the backend's version, never `package.json`'s. Recorded decisions:
  - Backend change: **none, stated explicitly.** The endpoint the comment asks to add already exists on main (TEST-05: `backend/app/routers/version.py`, `backend/app/services/version_service.py`, registered in `backend/app/main.py`, read at plan base), returning `{"version": "<pyproject version>"}`. Adding it again would register a duplicate route on the same path. The item therefore stays frontend-only in its File Manifest, with a runtime dependency on TEST-05 (already in its `depends_on`).
  - Loading state: the footer reads exactly `Task Notes` (no version, no "loading" word, no trailing `v`). The fetch settles in milliseconds, so a loading word would flash.
  - Failure state (network error, 5 s timeout, non-OK status, non-JSON or malformed body, a blank `version`, or the backend's own `"unknown"` sentinel): the footer also reads exactly `Task Notes`. A blank footer was rejected because it loses the app name; `unknown` was rejected because criterion 3 says the footer renders *without* the version when it cannot be resolved, and the backend's `"unknown"` is precisely an unresolved version.
  - Assumption (ambiguity): loading and failure are deliberately identical; nothing on the comment asks for them to be visually distinct, and a distinct "version unavailable" marker would be a new UI string no criterion asks for.

## Plan Overview
Frontend only. A new typed API client `frontend/src/api/version.ts` fetches `GET {API_BASE_URL}/api/version` and resolves to the version string or `null` for every unresolved case. `AppFooter` calls it once on mount and renders `Task Notes v{version}` when it resolves, and exactly `Task Notes` while loading or on failure. The API base URL is moved from `notes.ts` into one shared module so the two clients read one value from one source. `LandingPage.tsx` itself does not change (it already renders `<AppFooter />`). TEST-04's tests and UAT artifacts that assert the `package.json` version are re-pointed to the backend's version, since that assertion becomes false by design.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim from `notes.ts`.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./baseUrl` instead of defining it; behaviour unchanged.
  - `frontend/src/api/version.ts` (new): `type VersionResponse = { version: string }`; `fetchBackendVersion(): Promise<string | null>` calls `fetch(`${API_BASE_URL}/api/version`, { signal: AbortSignal.timeout(5000) })`; returns `null` (never throws) on a rejected fetch or timeout, `!response.ok`, a body that fails to parse, a body whose `version` is not a non-blank string, or a `version` equal to `"unknown"`; otherwise returns the trimmed string. No retry: a footer label does not warrant backoff, and the next page load retries naturally.
  - `frontend/src/components/AppFooter.tsx` (modify): drop the `package.json` import; `useState<string | null>(null)` plus a `useEffect` with an `isMounted` guard (same pattern as `LandingPage.tsx`) calling `fetchBackendVersion()`; render `Task Notes` followed by ` v{version}` only when `version` is a string. Keep `data-testid="app-footer"`, the `<footer>` element and `footerStyle` unchanged.
- Routes: none.
- State management: local component state in `AppFooter`.
- Design reference notes: AI freestyle. Existing footer values kept unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05; consumed, not changed)
- Request: no body, no parameters.
- Response: `200 {"version": "0.1.0"}` (value is `[project].version` of `backend/pyproject.toml`); `{"version": "unknown"}` when the backend's distribution metadata is not installed, which the client treats as unresolved.

## Technology Selection
- Version client (`frontend/src/api/version.ts`): chose the browser's native `fetch` over adding an HTTP client dependency, because `fetch` is already what `notes.ts` uses.
- Request timeout: chose the native `AbortSignal.timeout(5000)` over a hand-built `setTimeout` plus `AbortController`, because the native signal also covers a stalled response body and needs no cleanup.
- Shared base URL (`frontend/src/api/baseUrl.ts`): chose moving the existing constant into one module over duplicating the `http://localhost:8010` default in a second client, because one deployment-dependent value must have one source; no stdlib or platform feature applies.
- Footer state: chose React's `useState` and `useEffect` (installed) over a data-fetching library, because one fetch on mount needs nothing more.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: the one `API_BASE_URL` definition, read from `VITE_API_BASE_URL` with the existing default
- [A] frontend/src/api/version.ts: typed client for `GET /api/version`, resolving to the version or `null`
- [A] frontend/src/api/version.test.ts: unit tests of the client with `fetch` stubbed
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: browser specs for the backend version in the footer and the unreachable-endpoint fallback
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios per criterion plus an edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: the artifact copy of the manual UAT script

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of defining it
- [A] frontend/src/components/AppFooter.tsx: fetch the backend version on mount; render `Task Notes v{version}` or exactly `Task Notes`
- [A] frontend/src/components/AppFooter.test.tsx: replace the `package.json` assertion with present, loading and absent paths, mocking `../api/version`
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` and assert the footer shows the mocked backend version instead of the `package.json` version
- [D] e2e/tests/TEST-04_page_footer.spec.ts: assert the version from the page's own `GET /api/version` response instead of `frontend/package.json`
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: the version scenario compares against the backend's `GET /api/version`, and the URL reads port 5183
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: the version step compares against `GET /api/version`, and ports read 5183 and 8010

No dependency is added or changed, so no lockfile changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: the version client (every resolved and unresolved branch) and `AppFooter` (present, loading, absent), Vitest with Testing Library.
  - Directory: beside the file they cover, under `frontend/src/` (project standards: tests beside the file they cover)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: not warranted. No backend code, repository or endpoint changes; `GET /api/version` is already covered by `backend/tests/integration/test_version_integration.py` (TEST-05).
  - Directory: backend/tests/integration/
- E2E tests: criterion 1 in the real browser against the running backend, plus the unreachable-endpoint edge case via `page.route` aborting `**/api/version`. Specs match the version request by pathname (as TEST-03's spec does), never by a hardcoded host or port.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the unreachable-backend edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version from GET /api/version in the landing page footer` | — |
| 2 | The version comes from a single declared source (the backend's `GET /api/version`), never typed into the component | Unit | `requests /api/version from the configured API base URL`, `returns the version the backend reported`, `shows the backend version once GET /api/version resolves` | verifying it needs no navigation or interaction: it is which URL the client calls and that the rendered value is the response's, both observable with `fetch` stubbed |
| 3 | When the version cannot be resolved, the footer renders without it, never `undefined`, `null` or an empty gap | Unit | `reads exactly Task Notes when the version cannot be resolved`, `reads exactly Task Notes while the version is loading`, `returns null when the request fails`, `returns null when the response is not OK`, `returns null when the body has no usable version`, `returns null for the backend's unknown sentinel` | verifying it needs no navigation or interaction: it is a rendering rule over the client's resolved value, and each failure mode is a stubbed response |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `shows the backend version once GET /api/version resolves`, `reads exactly Task Notes when the version cannot be resolved` | the criterion itself names a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Open `/`, wait for the page's `GET /api/version` response, read its `version`, assert `app-footer` contains `Task Notes v{version}` | Given the app is running, When I open the landing page, Then the footer reads "Task Notes v" followed by the backend's version |
| 2 | Single declared source, the backend | covered at Unit, see Criterion coverage | Given the backend reports version X, When I open the landing page, Then the footer shows X and not frontend/package.json's version |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage; edge-case spec aborts `**/api/version` and asserts the footer text is exactly `Task Notes` | Given GET /api/version is unreachable, When I open the landing page, Then the footer reads exactly "Task Notes" |
| 4 | Component test asserts both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter tests, Then the present and absent cases pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: from the repository root, `docker compose up --build` has started `db`, `backend` (port 8010) and `frontend` (port 5183).
1. Open `http://localhost:8010/api/version` in a browser tab → the body reads `{"version":"0.1.0"}` (note the value shown).
2. Open `http://localhost:5183/` in another tab → the landing page with the title "Task Notes" loads.
3. Scroll to the bottom of the page and read the footer → it reads `Task Notes v0.1.0`, the same value as step 1.

### Criterion 2: The version comes from a single declared source, the backend
Prerequisites: the stack from Criterion 1 is running; `frontend/package.json` has `"version": "0.0.0"` and `backend/pyproject.toml` has `version = "0.1.0"`.
1. Open `http://localhost:5183/` and read the footer → it reads `Task Notes v0.1.0`, never `v0.0.0`.
2. Open the browser dev tools Network tab and reload the page → one `GET` request to `http://localhost:8010/api/version` answers 200 with `{"version":"0.1.0"}`.
3. Open `frontend/src/components/AppFooter.tsx` → no version literal and no `package.json` import appear in it.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: the stack from Criterion 1 is running.
1. Run `docker compose stop backend` from the repository root → the backend container stops.
2. Reload `http://localhost:5183/` → the page still loads, and the footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `null` and no trailing space or gap.
3. Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers again, and reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. From the repository root, run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains the tests `shows the backend version once GET /api/version resolves` and `reads exactly Task Notes when the version cannot be resolved`.
