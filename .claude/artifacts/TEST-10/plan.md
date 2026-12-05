# Implementation Plan, TEST-10: Footer shows the build commit

## Feature
> The landing page footer shows the short build commit next to the version.
>
> Acceptance criteria:
> 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
> 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
> 3. A component test covers the success, pending and failure paths.
>
> Notes: Frontend only, under `frontend/src/`. Modifies the footer TEST-08 creates. Depends on: TEST-08, TEST-09.

## Acceptance Criteria
- [ ] 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
- [ ] 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
- [ ] 3. A component test covers the success, pending and failure paths.

## Re-Plan Feedback
- Comment (tracker): 25 comments on the newest page, every one a framework note ("mayker-dev: PR opened for TEST-10 ..." / "[mayker-dev] Pull request opened ..."), all with reply_count 0; no human comment → Addressed by: not acted on, because none carries a requirement, a correction or an amendment to the description.
- Assumption (criterion 2 vs TEST-08's merged behaviour): the version and the commit arrive in the SAME `GET /api/version` response, and TEST-08 renders exactly `Task Notes` (no version) while that request is pending or after it fails. "Show the version alone" therefore cannot literally hold while pending or failed: there is no version yet. This plan reads criterion 2 as "the commit never appears as `undefined`, `null`, an error or a placeholder, and the footer degrades to what TEST-08 already shows": pending or failed → exactly `Task Notes` (TEST-08 unchanged); response OK with a usable version but no usable commit (missing, non-string, blank, or the backend's `unknown` default from TEST-09) → `Task Notes v{version}`, the version alone. That second case is the one where "version alone" is literally reachable, and it is what every environment without `BUILD_COMMIT` (local and CI) shows.
- Merged since the last plan: n/a (first plan, planned against main at 6683edc9, which contains TEST-08 #1214 and TEST-09 #1213).

## Plan Overview
Frontend only. The version client (`frontend/src/api/version.ts`) already reads `GET /api/version`; it is widened to return the `commit` field from the same response alongside `version`, normalised to null when absent or `unknown`. `AppFooter` renders the first 7 characters of that commit in a new span after the version span. No backend change: TEST-09 already returns `commit` (first 12 characters of `BUILD_COMMIT`, default `unknown`). One request per page load, as today.

Rendered text, per state:
- pending, or request failed / non-OK / unparseable / unusable version: `Task Notes` (unchanged from TEST-08)
- version usable, commit unusable: `Task Notes v0.1.0`
- version usable, commit usable: `Task Notes v0.1.0 (0123456)`

## Frontend Plan
- Components to create/modify: `frontend/src/components/AppFooter.tsx` (state becomes `BackendVersion | null`; render `<span data-testid="app-footer-commit"> ({first 7 chars})</span>` immediately after the existing `app-footer-version` span, only when the version is present and the commit is non-null); `frontend/src/api/version.ts` (`fetchBackendVersion()` keeps its name, its single request and its never-throw contract, and now resolves to `BackendVersion | null`, exported type `BackendVersion = { version: string; commit: string | null }`; the whole result is null exactly when it is null today; `commit` is the trimmed string, or null when missing, non-string, blank or `unknown`).
- Short form: a named constant `SHORT_COMMIT_LENGTH = 7` in `AppFooter.tsx`, applied with `commit.slice(0, SHORT_COMMIT_LENGTH)`; a commit shorter than 7 characters is shown whole.
- Routes: none.
- State management: local `useState` in `AppFooter`, unchanged pattern (one effect, `isMounted` guard).
- Design reference notes: AI freestyle (Design Reference mode NONE). The commit span inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`); no new style values.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-09; consumed, not changed)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}` (200). `commit` is the first 12 characters of `BUILD_COMMIT`, or `"unknown"` when it is unset or blank.
- Client result (`fetchBackendVersion`): `{ version: "0.1.0", commit: "0123456789ab" }`, or `{ version: "0.1.0", commit: null }` when the commit is unusable, or `null` when the version is unusable or the request fails.

## Technology Selection
- Commit shortening: chose the standard `String.prototype.slice(0, 7)` over any helper or dependency, because the stdlib covers it in one call.
- Commit transport: chose to read the `commit` field of the response `fetchBackendVersion` already fetches over a second client function or a second request, because the existing client and the existing request already carry it.
- No other net-new component, module or dependency is introduced; no new package.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: E2E spec, the footer shows the first 7 characters of the commit next to the version
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: resolve to `BackendVersion | null`, reading `commit` from the same response, null for missing, non-string, blank or `unknown`
- [A] frontend/src/api/version.test.ts: update the version assertions to the object shape; add commit-present and commit-absent cases
- [A] frontend/src/components/AppFooter.tsx: render the 7-character commit span after the version span
- [A] frontend/src/components/AppFooter.test.tsx: success, pending and failure paths, plus version-alone when the commit is unusable
- [A] frontend/src/components/LandingPage.test.tsx: update the `fetchBackendVersion` mock value to the new object shape (the footer it renders would otherwise read `v` with no version)

No dependency changes, so no lockfile entry. No `README.md` or `docs/DEVELOPMENT.md` edit: the feature changes no project structure, run configuration, dependency or test infrastructure (`BUILD_COMMIT` is already documented in `.env.example` by TEST-09).

## Testing Strategy
- Unit tests (Vitest, frontend): `version.test.ts` for the client's commit parsing; `AppFooter.test.tsx` for the success, pending, failure and commit-absent renders, with `fetchBackendVersion` mocked; `LandingPage.test.tsx` mock updated only.
  - Directory: co-located under `frontend/src/` (existing frontend convention; `backend/tests/unit/` is the backend's)
  - Naming: `{Module}.test.ts(x)`, existing convention
- Integration tests: not warranted, no backend, repository or endpoint change (TEST-09's integration tests already cover `commit` on `GET /api/version`).
  - Directory: backend/tests/integration/ (untouched)
- E2E tests: one spec for criterion 1. It intercepts `**/api/version` with `page.route`, calls `route.fetch()` for the real response, replaces only `commit` with `0123456789ab` and fulfils, so the expected text is deterministic whatever `BUILD_COMMIT` the environment has; asserts `app-footer` reads `Task Notes v{real version} (0123456)` and `app-footer-commit` reads ` (0123456)`.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus the edge case "commit is unknown, footer shows the version alone".
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | E2E | `shows the first 7 characters of the build commit next to the version`, `renders the first 7 characters of the commit next to the version` | — |
| 2 | While pending or failed, the footer shows the version alone, never `undefined` or an error | Unit | `renders exactly Task Notes while the version is still loading`, `renders exactly Task Notes when the version is absent`, `renders the version alone when the commit is absent`, `returns a null commit when the backend reports unknown, blank or no commit` | verifying it needs no navigation or interaction: it is the component's render of each client result, which a mocked client drives exactly (pending cannot be held open deterministically in a browser); TEST-08's E2E failure spec already asserts the failed render in the browser |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the commit next to the version`, `renders exactly Task Notes while the version is still loading`, `renders exactly Task Notes when the version is absent` | verifying it needs no navigation or interaction: the criterion is the existence of the component tests themselves |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the 7-character commit next to the version | Route `/api/version` through `route.fetch()`, override `commit` to `0123456789ab`, load `/`, assert footer text `Task Notes v{version} (0123456)` | Given the backend reports commit `0123456789ab` When I open the landing page Then the footer reads `Task Notes v0.1.0 (0123456)` |
| 2 | Pending or failed shows no `undefined` or error | covered at Unit, see Criterion coverage | Given the backend reports commit `unknown` When I open the landing page Then the footer reads `Task Notes v0.1.0` and contains no `undefined` |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend tests When I run `npm --prefix frontend test` Then the AppFooter tests pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: the stack is up with `docker compose up -d` from the repo root; frontend at `http://localhost:5183`, backend at `http://localhost:8010`.
1. From the repo root run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → prints `{"version":"0.1.0","commit":"0123456789ab"}`.
3. Open `http://localhost:5183/` in a browser and scroll to the bottom of the landing page → the footer reads exactly `Task Notes v0.1.0 (0123456)`: 7 commit characters, in parentheses, after the version.
4. Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0 (abc1234)`.

### Criterion 2: While pending or failed, no `undefined` or error; the version stands alone when there is no commit
Prerequisites: as for Criterion 1.
1. Run `docker compose up -d backend` with `BUILD_COMMIT` unset (restores the `unknown` default), then reload `http://localhost:5183/` → the footer reads exactly `Task Notes v0.1.0`, with no parentheses, no `unknown` and no `undefined`.
2. Run `docker compose stop backend`, then reload `http://localhost:5183/` → the footer reads exactly `Task Notes`; no `undefined`, `null`, `NaN` or error text appears anywhere in the footer.
3. In the browser's DevTools Network tab set throttling to "Slow 3G" and reload with the backend running again (`docker compose start backend`) → while `/api/version` is still in flight the footer reads `Task Notes`, and it changes to `Task Notes v0.1.0` once the response arrives.
4. Set throttling back to "No throttling".

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read the run's test titles (add `-- --reporter=verbose` if needed) → `renders the first 7 characters of the commit next to the version`, `renders exactly Task Notes while the version is still loading` and `renders exactly Task Notes when the version is absent` all ran and passed.
