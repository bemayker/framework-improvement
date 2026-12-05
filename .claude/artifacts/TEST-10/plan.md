# Implementation Plan, TEST-10: Footer shows the build commit

## Feature
> A small frontend feature staged 2026-10-02 for sitting 2 of the 0.3.250 release run (Arm E, **wave 2**). It needs TEST-08's footer and TEST-09's endpoint, so it cannot start until both are done: this is the item that makes the run cross a wave boundary.
>
> ## What
>
> The landing page footer shows the short build commit next to the version.
>
> ## Acceptance criteria
>
> 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
> 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
> 3. A component test covers the success, pending and failure paths.
>
> ## Notes
>
> Frontend only, under `frontend/src/`. Modifies the footer TEST-08 creates.
>
> Depends on: TEST-08, TEST-09.

## Acceptance Criteria
- [ ] 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
- [ ] 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
- [ ] 3. A component test covers the success, pending and failure paths.

## Re-Plan Feedback
- Comment (tracker): 25 newest comments read by the dispatching session, all framework PR-opened notes from earlier runs, none from a human → Addressed by: nothing to act on; no comment changes the feature text.
- Merged since the last plan: n/a (fresh plan, branched from current main 75abf27e, which already contains TEST-08's footer and version client and TEST-09's `commit` field).
- Assumption (criterion 2, recorded instead of a question): the version and the commit come from the same `GET /api/version` call, so while it is pending or after it fails there is no version either. "The version alone" is read as "the footer TEST-08 shipped, without any commit": `Task Notes` while pending or on failure (TEST-08's existing behaviour, unchanged), and `Task Notes v{version}` when the version resolved but the commit is unusable. Never `undefined`, `null`, `unknown` or an error text.
- Assumption (unusable commit): TEST-09's backend answers `commit: "unknown"` when `BUILD_COMMIT` is unset or blank (`backend/app/core/config.py` `DEFAULT_BUILD_COMMIT`). That sentinel, an empty string, a missing field or a non-string value is treated as "no commit": the footer shows the version alone. A bad commit never fails the version, which keeps TEST-08's version display working.
- Assumption (format): the commit renders as ` (abc1234)` in its own `data-testid="app-commit"` span directly after the `app-version` span, so the footer reads `Task Notes v0.1.0 (abc1234)`. The backend already cuts to 12 characters; the footer cuts to the first 7.

## Plan Overview
Frontend only. The existing version client (`frontend/src/api/version.ts`) returns the backend version as a string; it is widened to return `{ version, commit }`, where `commit` is the backend's commit string or `null` when unusable. `AppFooter` stores that object and renders the first 7 characters of `commit` next to the version when both are present. No backend, routing or dependency change. `LandingPage.tsx` is not touched; only its test's mock of the version client changes shape.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `fetchBackendVersion()` returns `Promise<BackendVersion>` with `type BackendVersion = { version: string; commit: string | null }`. Existing rejections stay exactly as they are (non-OK status, malformed or empty `version`, `version === "unknown"`). `commit` is the response's `commit` when it is a non-empty string other than `"unknown"`, otherwise `null`. A malformed commit never rejects. Update the module's leading comment to name TEST-10.
  - `frontend/src/components/AppFooter.tsx`: state becomes `BackendVersion | null` (null covers pending and failure, as today). Render `{APP_NAME}`, then, when state is set, `<span data-testid="app-version"> v{version}</span>`, then, when `commit !== null`, `<span data-testid="app-commit"> ({commit.slice(0, 7)})</span>`. Keep the `isMounted` guard and the swallowed rejection.
- Routes: none.
- State management: local `useState` in `AppFooter`, as today.
- Design reference notes: AI freestyle (Design Reference mode NONE). The commit span inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`); no new style values.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-09; consumed, not changed)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}` (200). `commit` is at most 12 characters and is `"unknown"` when the backend has no `BUILD_COMMIT`.
- Client contract (new shape of `fetchBackendVersion`): resolves `{ version: "0.1.0", commit: "0123456789ab" }`, or `{ version: "0.1.0", commit: null }` when the commit is `"unknown"`, empty, missing or not a string; rejects in the same cases as today.

## Technology Selection
- Short commit: chose `String.prototype.slice(0, 7)` over any formatting helper or dependency; the standard library covers it.
- No net-new component, module or dependency: the feature extends the existing `version.ts` client and `AppFooter` component.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: browser spec, short commit shown next to the version, and version alone for an unknown commit (both with a `page.route`-fulfilled `/api/version`)
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }`, commit normalised to `string | null`
- [A] frontend/src/api/version.test.ts: assert the new return shape and the null-commit cases
- [A] frontend/src/components/AppFooter.tsx: render the 7-character commit in an `app-commit` span after the version
- [A] frontend/src/components/AppFooter.test.tsx: success, pending, failure and unusable-commit paths with the new mock shape
- [A] frontend/src/components/LandingPage.test.tsx: version-client mock resolves `{ version: "0.1.0", commit: null }` instead of a string (LandingPage.tsx itself is unchanged)

No dependency changes, so no lockfile entry. No project structure, run configuration, dependency or test infrastructure change, so neither README.md nor docs/DEVELOPMENT.md needs an edit.

## Testing Strategy
- Unit tests: Vitest, co-located. `version.test.ts` covers the client's commit normalisation; `AppFooter.test.tsx` covers the success, pending, failure and unusable-commit rendering.
  - Directory: `frontend/src/` (co-located `*.test.ts(x)`, per project standards; `backend/tests/unit/` does not apply to a frontend-only change)
  - Naming: `{Module}.test.ts(x)` beside the module
- Integration tests: not warranted. No repository, model, migration or endpoint changes (`testing_standards.md` Section 6); TEST-09's integration tests already cover the `commit` field.
  - Directory: `backend/tests/integration/` (unused here)
- E2E tests: one spec file proving the commit reaches the rendered landing page footer in a real browser, plus one edge-case spec. `/api/version` is fulfilled with `page.route` because the CI and local backends run with `BUILD_COMMIT` unset and would answer `"unknown"`.
  - Directory: `e2e/tests/`
  - File: `e2e/tests/TEST-10_footer_build_commit.spec.ts`
- UAT scenarios: one scenario per criterion plus one edge case (unknown commit).
  - Directory: `e2e/uat/scenarios/`

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | E2E | `shows the short build commit next to the version in the landing page footer`, `renders the first 7 characters of the backend commit next to the version`, `returns the version and the commit from GET /api/version` | — |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error | Unit | `renders no commit while the version request is pending`, `renders no commit and no undefined text when the version request fails`, `renders the version alone when the backend reports no usable commit`, `returns a null commit when the backend reports the unknown sentinel` | verifying it needs no navigation or interaction: it is the component's rendering of a pending or rejected client promise, which a component test drives deterministically and a browser cannot hold pending |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the backend commit next to the version`, `renders no commit while the version request is pending`, `renders no commit and no undefined text when the version request fails` | verifying it needs no navigation or interaction: the criterion is the existence of the component tests themselves |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the 7-character commit next to the version | `page.route("**/api/version")` fulfils `{"version": "0.1.0", "commit": "0123456789ab"}`; goto `/`; expect `app-footer` text `Task Notes v0.1.0 (0123456)` and `app-commit` text ` (0123456)` | Given the backend reports commit 0123456789ab When I open the landing page Then the footer reads Task Notes v0.1.0 (0123456) |
| 2 | Pending or failure shows the version alone | covered at Unit, see Criterion coverage; edge-case spec fulfils `"commit": "unknown"` and expects `Task Notes v0.1.0` with no `app-commit` | Given the version request fails When I open the landing page Then the footer reads Task Notes with no undefined or error text |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend test suite When I run the AppFooter tests Then the run passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version
Prerequisites: on branch `feature/TEST-10-footer-build-commit`; Postgres running per CLAUDE.md Backing Services; frontend dev server on http://localhost:5183.
1. In a terminal start the backend with a known commit: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010` → the backend starts.
2. Run `curl -s http://localhost:8010/api/version` → body shows `"commit":"0123456789ab"` and a `version` such as `0.1.0`.
3. Open http://localhost:5183/ in a browser and scroll to the footer → it reads `Task Notes v0.1.0 (0123456)`: exactly 7 commit characters, in brackets, directly after the version.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: as Criterion 1.
1. Stop the backend and start it with no commit: `BUILD_COMMIT= uv run --directory backend uvicorn app.main:create_app --factory --port 8010`; reload http://localhost:5183/ → the footer reads `Task Notes v0.1.0` with no brackets and no `unknown`.
2. Stop the backend entirely and reload http://localhost:5183/ → the footer reads `Task Notes` only: no version, no commit, no `undefined`, no error text.
3. Restart the backend as in Criterion 1 step 1, open browser DevTools, Network tab, set throttling to `Slow 3G`, and reload → while `/api/version` is still loading the footer reads `Task Notes` with no `undefined`; once it completes it reads `Task Notes v0.1.0 (0123456)`.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains the tests `renders the first 7 characters of the backend commit next to the version`, `renders no commit while the version request is pending` and `renders no commit and no undefined text when the version request fails`.
