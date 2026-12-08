# Implementation Plan, TEST-10: Footer shows the build commit

## Feature
> The landing page footer shows the short build commit next to the version.
>
> Notes: Frontend only, under `frontend/src/`. Modifies the footer TEST-08 creates. Depends on: TEST-08, TEST-09.

## Acceptance Criteria
- [ ] 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
- [ ] 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
- [ ] 3. A component test covers the success, pending and failure paths.

## Re-Plan Feedback
- Comment (tracker | PR): none. The ClickUp task carries no comments and this is a first plan on main at 577e2597 (the earlier implementation, #1356, was reset off main by #1359), so no merged-since path applies: n/a (fresh plan, branched from current main).
- Assumption (criterion 2, no comment to settle it): version and commit arrive in ONE response of `GET /api/version`, so there is no moment where the version is known and the commit request is still pending. "Pending or failed" therefore keeps TEST-08's behaviour exactly (the footer reads `Task Notes`, no version span, no commit span, no `undefined`/`null`/error text), and "the version alone" is what the footer shows when the request succeeds but carries no usable commit (field absent, not a string, or blank), which is the version-skew case of a backend older than TEST-09.
- Assumption (criterion 1): the commit is shown as the backend reports it, cut to its first 7 characters, including TEST-09's `unknown` default when BUILD_COMMIT is unset (`backend/app/core/config.py` DEFAULT_BUILD_COMMIT). Hiding that sentinel would couple the frontend to a backend literal no criterion names; it is recorded here rather than special-cased.

## Plan Overview
Frontend only. The version API client (`frontend/src/api/version.ts`) returns the commit alongside the version instead of the version string alone; `AppFooter` renders the first 7 characters of that commit in its own `app-footer-commit` span right after the existing `app-footer-version` span. Footer text on success becomes `Task Notes v{version} ({commit7})`. No backend change: TEST-09 (#1361) already returns `{ "version": ..., "commit": ... }` from `GET /api/version`. TEST-08's E2E spec asserts the footer's full text exactly and is adjusted to assert the version span, so it stays green once the commit appears.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `VersionResponse` gains `commit: string`; new exported type `BackendVersion = { version: string; commit: string | null }`; `getBackendVersion()` now resolves to `BackendVersion`. Version validation is unchanged (non-OK status, missing or blank version still reject). The commit is `body.commit` when it is a non-blank string, otherwise `null`, and never makes the call reject: a missing commit must not cost the footer its version.
  - `frontend/src/components/AppFooter.tsx`: state becomes `BackendVersion | null`; render `<span data-testid="app-footer-version"> v{version}</span>` as today, then, only when `commit !== null`, `<span data-testid="app-footer-commit"> ({commit.slice(0, COMMIT_DISPLAY_LENGTH)})</span>` with `const COMMIT_DISPLAY_LENGTH = 7`. Pending and failure paths unchanged (app name only).
- Routes: none.
- State management: local `useState` in `AppFooter`, as TEST-08 already does; no shared state.
- Design reference notes: AI freestyle. The commit span carries no style of its own; it inherits the existing `footerStyle` (font-size 0.875rem, color #5f5f5f, margin-top 1.5rem) unchanged.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (existing, TEST-09)
- Request: none
- Response: `{"version": "0.1.0", "commit": "577e259711e6"}` (commit is at most 12 characters per TEST-09's service, or `unknown` when BUILD_COMMIT is unset). The frontend consumes `version` (required) and `commit` (optional for the frontend: absent or blank yields `null`).

## Technology Selection
- No net-new component, module or dependency: the change extends the existing `frontend/src/api/version.ts` client and `AppFooter` component; truncation is the standard `String.prototype.slice`, and tests use the Vitest, Testing Library and Playwright setup already installed.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: browser spec for criterion 1 against the running stack, plus the no-commit edge case
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus the no-commit edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/TEST-10/uat_script.md: the artifact copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }` (`BackendVersion`), commit `null` when absent, non-string or blank
- [A] frontend/src/api/version.test.ts: update the success test to the new return shape; add commit-present and commit-absent cases
- [A] frontend/src/components/AppFooter.tsx: render the 7-character commit in an `app-footer-commit` span after the version
- [A] frontend/src/components/AppFooter.test.tsx: mock resolves `BackendVersion`; add success, no-commit, pending and failure commit assertions
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: its exact `toHaveText("Task Notes v{version}")` on the whole footer breaks once the commit renders; assert the `app-footer-version` span's text instead, leaving the abort test untouched

No dependency changes, so no lockfile entry. No `README.md` or `docs/DEVELOPMENT.md` edit: the feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: Vitest + Testing Library on the API client (`version.test.ts`) and the footer component (`AppFooter.test.tsx`): success with commit, success without commit, pending, failure.
  - Directory: sibling to the source under `frontend/src/` (project convention; backend unit directory `backend/tests/unit/` is not touched)
  - Naming: `{Module}.test.ts(x)` next to the module
- Integration tests: not warranted. No repository, model, migration or endpoint changes (testing_standards.md Section 6); TEST-09's integration tests already cover `GET /api/version`.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: one spec loading `/` against the running stack, waiting for the real `/api/version` response and asserting the footer's commit span equals the first 7 characters of its `commit`; one edge spec where `/api/version` is fulfilled with `{"version": "0.1.0"}` and the footer shows the version and no commit span. TEST-08's spec adjusted as listed.
  - Directory: e2e/tests/
  - File: TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus the no-commit edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | E2E | `shows the first 7 characters of the /api/version commit next to the version in the footer`, `renders the first 7 characters of the build commit next to the version`, `returns the commit the backend sent alongside the version` | — |
| 2 | While pending or failed, the footer shows the version alone, never `undefined` or an error | Unit | `renders no commit while the version request is pending`, `renders no commit when the version request fails`, `renders the version alone when the response carries no commit`, `returns a null commit when the response carries no commit string` | verifying it needs no navigation or interaction: it is the component's render for a pending, rejected or commit-less promise, which a mocked client drives deterministically |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the build commit next to the version`, `renders no commit while the version request is pending`, `renders no commit when the version request fails` | verifying it needs no navigation or interaction: the criterion is the existence of the component tests themselves, in AppFooter.test.tsx |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows first 7 chars of the commit next to the version | Open `/`, capture the `/api/version` response, assert `app-footer-commit` reads `({commit.slice(0,7)})` and follows `app-footer-version` | Given the backend is running, When I open the landing page, Then the footer reads `Task Notes v{version} ({first 7 of commit})` |
| 2 | Pending or failed shows the version alone, never `undefined` or an error | covered at Unit, see Criterion coverage; the no-commit edge runs in the E2E spec, TEST-08's abort spec still covers failure in the browser | Given `/api/version` fails, When I open the landing page, Then the footer reads `Task Notes` with no `undefined` or error text |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When it runs, Then the AppFooter success, pending and failure tests pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version
Prerequisites: stack started with `BUILD_COMMIT=577e259711e6d38c3127df61952071b0fe0b1cce docker compose up -d --build` from the repository root; frontend at http://localhost:5183, backend at http://localhost:8010.
1. Open http://localhost:8010/api/version in the browser → the JSON shows `"commit": "577e259711e6"` and a `"version"` value (for example `0.1.0`).
2. Open http://localhost:5183/ → the footer at the bottom of the landing page reads `Task Notes v0.1.0 (577e259)`: the version from step 1, then the first 7 characters of the commit in parentheses.
3. Right-click the commit text and choose Inspect → it sits in a span with `data-testid="app-footer-commit"` directly after the `app-footer-version` span.
4. Restart the stack with `docker compose up -d` without BUILD_COMMIT set, then reload http://localhost:5183/ → the footer reads `Task Notes v0.1.0 (unknown)`, TEST-09's default commit cut to 7 characters.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: stack running as in Criterion 1; browser DevTools open on the Network tab.
1. In DevTools Network, right-click any request and choose Block request URL, entering `*/api/version`, then reload http://localhost:5183/ → the footer reads exactly `Task Notes`, with no `undefined`, `null`, `NaN` or error text and no parentheses.
2. Remove the block, set Network throttling to Slow 3G and reload → while the `/api/version` request is still pending the footer reads `Task Notes` only; once it completes it reads `Task Notes v0.1.0 (577e259)`.
3. Stop the backend with `docker compose stop backend` and reload http://localhost:5183/ → the landing page still loads and the footer reads `Task Notes`, with no error shown on the page.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` from the repository root → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open frontend/src/components/AppFooter.test.tsx → it contains the tests `renders the first 7 characters of the build commit next to the version`, `renders no commit while the version request is pending` and `renders no commit when the version request fails`.
