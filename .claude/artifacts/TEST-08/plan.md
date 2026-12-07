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
<!-- Criterion 2 is amended and criterion 5 added by the tracker comment (see Re-Plan Feedback): a comment overrides the description where they disagree. -->
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. (amended by tracker comment) The version comes from a single declared source, the backend at runtime: the footer fetches `GET /api/version`, whose value is the backend's `[project].version` in `backend/pyproject.toml`. It is never a string typed into the component and never the frontend's `package.json` version; a frontend built against an older backend shows the backend's version.
- [ ] 3. When the version cannot be resolved (request fails, backend unreachable, non-OK status, malformed body, or the backend's own `unknown` sentinel), the footer renders without it rather than showing `undefined`, `null`, `unknown` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.
- [ ] 5. (added by tracker comment) Before `GET /api/version` resolves, the footer shows the app name only (`Task Notes`), the same text as the failure state, with no placeholder and no blank footer.

## Re-Plan Feedback
- Comment (tracker): "The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own." → Addressed by: criterion 2 amended; `AppFooter` fetches the version through a new client `frontend/src/api/version.ts` and the `package.json` import is removed from the component and its tests. **The endpoint already exists on main**: `GET /api/version` was delivered by TEST-05 (`backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`, registered in `backend/app/main.py`, CORS already allows `GET` from `http://localhost:5183`), returning `{"version": "<pyproject version>"}`. So this plan adds no backend code; see the next line.
- Comment (tracker): "This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: stated here and in `## Backend Plan`. The item is no longer frontend-only in *dependency*: it now depends at runtime on the backend's `GET /api/version` (TEST-05). It is still frontend-only in *files*, because that endpoint is already on main (checked at plan base faa339f6), so the File Manifest carries no `[B]` entry. Had the endpoint been absent this plan would have added it; it was not, so adding a second one would be duplicate work. TEST-09 (planned concurrently) may extend this endpoint's response with a commit field: the client below reads only `version` and ignores extra fields, so either order of merge works.
- Comment (tracker): "The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted." → Addressed by: **decision recorded** — loading state: the footer renders `Task Notes` (app name only, no `v`, no placeholder, no spinner). Failure state: identical, `Task Notes` only. Never a blank footer and never the word `unknown`. Reason: criterion 3 already says "renders without it rather than an empty gap", the footer stays a stable, non-empty landmark, and showing `unknown` would display a value that is not a version. The backend's own sentinel `unknown` (returned by `version_service.get_app_version` when the distribution metadata is missing) is treated as unresolved for the same reason. Criterion 5 added so this is tested, not assumed.
- Assumption (no comment needed it decided): one fetch on mount, no retry and no polling. A version does not change while the page is open, and retry is not asked for (`user_story_alignment.md` Section 3, no gold plating).
- No `[merged-since]` lines were in the dispatch: this is a first plan on current main (faa339f6), and the item's earlier code was removed by that reset.

## Plan Overview
Frontend-only change in files. `AppFooter` stops importing `package.json` and instead calls a new `getAppVersion()` client function that requests the backend's existing `GET /api/version`. The footer renders `Task Notes` immediately and appends ` v{version}` once the request resolves to a real version; on failure or the `unknown` sentinel it stays `Task Notes`. The API base URL, currently private to `frontend/src/api/notes.ts`, moves to a shared `frontend/src/api/baseUrl.ts` so the default `http://localhost:8010` and its `VITE_API_BASE_URL` override keep exactly one source (`coding_standards.md` Section 5, one value one source). `LandingPage.tsx` is not modified: the footer owns its own fetch, which keeps this item off the file BUG-04 edits. Tests that asserted the `package.json` version (component tests and TEST-04's E2E spec) are updated, because that version is no longer what the footer shows.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/components/AppFooter.tsx`: drop `import { version } from "../../package.json"`; hold `version: string | null` in `useState(null)`; on mount call `getAppVersion()` in a `useEffect` with the same `isMounted` guard `LandingPage.tsx` uses; on resolve set the value, on reject leave it null. Render `<footer data-testid="app-footer">Task Notes{version && <span data-testid="app-version"> v{version}</span>}</footer>` so the absent case has no trailing space and no `v`. Keep the existing `footerStyle` and the `contentinfo` landmark.
  - `frontend/src/api/version.ts` (new): `getAppVersion(): Promise<string | null>` fetches `${API_BASE_URL}/api/version`; throws `Loading the version failed: {status} {statusText}` on a non-OK response (same shape as `notes.ts`); resolves `null` when the body's `version` is not a non-empty string or equals the backend sentinel `unknown`; otherwise resolves the string. Typed response `type VersionResponse = { version: string }`.
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL` (`import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`), moved verbatim from `notes.ts`.
  - `frontend/src/api/notes.ts`: import `API_BASE_URL` from `./baseUrl` instead of declaring it; behaviour unchanged (its existing `notes.test.ts`, including the `VITE_API_BASE_URL` override test, must still pass unmodified).
- Routes: none.
- State management: local `useState` in `AppFooter`; no context or store.
- Design reference notes: AI freestyle (Design Reference mode NONE). Keep TEST-04's existing footer style unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem. The version span inherits it.

## Backend Plan
No backend changes required. `GET /api/version` already exists on main (TEST-05) and returns `{"version": "0.1.0"}` from `backend/pyproject.toml` via package metadata; the CORS middleware in `backend/app/main.py` already allows `GET` from `http://localhost:5183`. This is recorded explicitly because the tracker comment asked for a backend endpoint: the dependency is real, the code change is not needed.

## API Integration Plan
No external API integration. The footer consumes this project's own backend endpoint, specified under `## API Contract`.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05)
- Request: no body, no parameters
- Response: 200, `{"version": "0.1.0"}`. The backend returns `{"version": "unknown"}` when its package metadata is missing; the frontend treats that as unresolved. Any additional field (TEST-09 may add the build commit) is ignored by this client.

## Technology Selection
- Footer version fetch: chose the browser's native `fetch` inside a `useEffect` over adding a data-fetching library (none is installed and a single GET on mount needs none), matching the existing `notes.ts` client.
- `frontend/src/api/version.ts`: chose a small module in the existing `api/` client layer over calling `fetch` inside the component, because components never call `fetch` directly in this codebase (`notes.ts` header).
- `frontend/src/api/baseUrl.ts`: chose moving the existing base-URL constant into its own module over duplicating it in `version.ts`; no stdlib, platform feature or dependency applies, it is a three-line extraction.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: the single source of `API_BASE_URL` (default plus `VITE_API_BASE_URL` override), moved from notes.ts
- [A] frontend/src/api/version.ts: `getAppVersion()` client for `GET /api/version`, null on the `unknown` sentinel or malformed body, throws on non-OK
- [A] frontend/src/api/version.test.ts: unit tests of the version client with `fetch` stubbed
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: E2E for the footer showing the backend's version, plus the unreachable-endpoint edge case
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: the artifact copy build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of declaring it
- [A] frontend/src/components/AppFooter.tsx: fetch the version from the backend; loading and failure render `Task Notes` only; drop the package.json import
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; assert present, pending, failed, sentinel and backend-differs-from-frontend paths
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` and replace the package.json version assertion with the mocked backend version
- [D] e2e/tests/TEST-04_page_footer.spec.ts: remove the assertions on `frontend/package.json`'s version (the footer no longer shows it); keep the app-name, landmark, heading and mobile-visibility checks

No dependency manifest changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test-infrastructure change.

## Testing Strategy
- Unit tests: frontend only (Vitest). `version.test.ts` covers the client (happy path, sentinel, malformed body, non-OK). `AppFooter.test.tsx` covers the component's present, pending, failed and sentinel paths with `../api/version` mocked. No backend unit tests: no backend code changes.
  - Directory: colocated with the module under `frontend/src/` (project convention, `project-standards.md` Layout)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: no new ones (no router, repository or model change). The existing `backend/tests/integration/test_version_integration.py` already covers the endpoint this feature consumes and is named in the coverage table as the source-of-truth check.
  - Directory: backend/tests/integration/
- E2E tests: the footer on the real landing page shows the version from the browser's own `/api/version` response; edge case: with `/api/version` aborted via `page.route`, the footer reads `Task Notes` and contains no `v`, `undefined`, `null` or `unknown`. The expected version is read from the intercepted response, never hardcoded and never from `package.json`.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one per criterion plus the unreachable-backend edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend's version in the footer on the landing page` | — |
| 2 | The version comes from the backend's `GET /api/version` at runtime, never typed in, never package.json | Unit | `renders the backend version even when it differs from the frontend package version`, `returns the version the backend sent, from the default base URL`, `test_get_version_returns_200_with_version_from_pyproject` | verifying the source needs no navigation or interaction: it is the client's request and the component's use of its result, with a mocked backend version that differs from package.json; the backend side is the existing integration test |
| 3 | When the version cannot be resolved the footer renders without it | Unit | `renders only the app name when the version request fails`, `renders only the app name when the backend reports the unknown sentinel`, `returns null when the backend reports the unknown sentinel`, `throws with the status and reason when the response is not OK` | verifying it needs no navigation or interaction: it is a render branch on a rejected or sentinel result (the E2E edge spec additionally exercises it in the browser) |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version returned by the backend`, `renders only the app name when the version request fails` | the criterion is itself a component test |
| 5 | Before `GET /api/version` resolves, the footer shows `Task Notes` only | Unit | `renders only the app name while the version request is pending` | verifying it needs no navigation or interaction: it is the initial render with a never-resolving promise, which a browser run cannot hold open deterministically |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version | Open `/`, wait for the `/api/version` response, assert `app-footer` contains `v` plus that response's version | Given the backend is running, When I open the landing page, Then the footer reads Task Notes v{backend version} |
| 2 | Version comes from the backend at runtime | covered at Unit, see Criterion coverage | Given the frontend package version is 0.0.0 and the backend reports 0.1.0, When I open the landing page, Then the footer shows v0.1.0 |
| 3 | Unresolvable version is omitted | covered at Unit; E2E edge spec aborts `/api/version` and asserts the footer reads `Task Notes` with no `v`, `undefined`, `null` or `unknown` | Given /api/version is unreachable, When I open the landing page, Then the footer reads Task Notes only |
| 4 | Component test covers both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter tests, Then they pass |
| 5 | Loading state shows the app name only | covered at Unit, see Criterion coverage | Given a slow /api/version, When the page first renders, Then the footer reads Task Notes before the version appears |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: the stack is running (`docker compose up -d --build` from the repo root), backend on http://localhost:8010, frontend on http://localhost:5183.
1. Open `http://localhost:8010/api/version` in the browser → the JSON body reads `{"version":"0.1.0"}` (the value of `version` in `backend/pyproject.toml`).
2. Open `http://localhost:5183/` → the landing page shows the `Task Notes` heading and the note form.
3. Scroll to the footer at the bottom of the page → it reads `Task Notes v0.1.0`.

### Criterion 2: The version comes from the backend at runtime
Prerequisites: as for Criterion 1.
1. Open `frontend/package.json` → its `"version"` is `0.0.0`, which differs from the backend's `0.1.0`.
2. Open `http://localhost:5183/` with DevTools open on the Network tab → a `GET` request to `http://localhost:8010/api/version` appears with status 200.
3. Read the footer → it reads `Task Notes v0.1.0`, the backend's value, not `v0.0.0`.
4. Open `frontend/src/components/AppFooter.tsx` → it contains no version literal and no `package.json` import.

### Criterion 3: When the version cannot be resolved the footer renders without it
Prerequisites: as for Criterion 1.
1. Run `docker compose stop backend` from the repo root → the command reports the backend container stopped.
2. Reload `http://localhost:5183/` → the footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, and no trailing gap.
3. Run `docker compose start backend` and reload the page → the footer again reads `Task Notes v0.1.0`.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0, with the tests `renders the version returned by the backend` and `renders only the app name when the version request fails` listed.

### Criterion 5: Before the version request resolves, the footer shows the app name only
Prerequisites: as for Criterion 1, in Chrome.
1. Open DevTools on `http://localhost:5183/`, Network tab, set throttling to `Slow 3G`.
2. Reload the page and watch the footer while the `/api/version` request is pending → the footer reads `Task Notes` (never blank), then changes to `Task Notes v0.1.0` when the request completes.
3. Set throttling back to `No throttling`.
