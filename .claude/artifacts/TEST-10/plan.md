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
- Comment (tracker): the item's only comments are "Pull request: {url}" lines from earlier runs whose code was reset off main → not acted on because they carry no requirement; this is a first plan against main at 8a25df9e.
- Assumption (criterion 2, recorded instead of a question): the version and the commit arrive in the same `GET /api/version` response (TEST-09's `{version, commit}`), so while that one request is pending, or when it fails, no version is known either. The footer then stays exactly as TEST-08 left it (`Task Notes`, no version span, no commit span, never `undefined`, `null` or an error text). "Version alone" is what the footer shows when the response carries a usable version but no usable commit: the `commit` field missing, non-string, blank, or the backend's `unknown` sentinel (`DEFAULT_BUILD_COMMIT` in backend/app/core/config.py, which is what local and CI runs report because BUILD_COMMIT is unset there).
- Assumption (format): the commit renders as ` (abc1234)` in its own `data-testid="app-footer-commit"` span right after the version span, so the footer reads `Task Notes v0.1.0 (abc1234)`. The commit is shown only when the version is shown, since the criterion places it "next to the version".
- Assumption (where the 7-character cut lives): the version client cuts the backend's 12-character commit to 7, so the component renders what it is given.

## Plan Overview
Frontend only. The version client (`frontend/src/api/version.ts`) returns both the version and the short commit from the single `GET /api/version` call, and `AppFooter` renders the commit next to the version. The client's return shape changes from `string | null` to an object, so its own unit test, the footer's component test and the one existing caller-side mock in `LandingPage.test.tsx` change with it. One E2E spec checks the footer in the browser with a stubbed `/api/version` answer (the real backend reports `unknown` without BUILD_COMMIT). No backend change: TEST-09 already serves `commit`.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `fetchBackendVersion()` now resolves `BackendVersion = { version: string | null; commit: string | null }`. Version handling is unchanged (trimmed; empty or `unknown` becomes null; a non-string version still throws "response has no version"; non-OK still throws through `requestFailed`). Commit: trimmed; a non-string, empty, or `unknown` commit becomes null; otherwise the first 7 characters (`SHORT_COMMIT_LENGTH = 7`). A missing commit never throws, so a backend older than TEST-09 still shows its version.
  - `frontend/src/components/AppFooter.tsx`: state becomes `BackendVersion | null` (null while pending and after a failure, as now). Renders the existing `app-footer-version` span when `version` is non-null, and, when `version` and `commit` are both non-null, a `<span data-testid="app-footer-commit"> ({commit})</span>` immediately after it. Pending and failure paths are unchanged.
  - `frontend/src/components/AppFooter.test.tsx`: mocks resolve the new shape; adds the commit success test, the "version alone" test, and asserts no commit span on pending and failure.
  - `frontend/src/api/version.test.ts`: existing tests updated to the new shape; adds commit cut, commit sentinel and missing-commit tests.
  - `frontend/src/components/LandingPage.test.tsx`: one line, the `fetchBackendVersion` mock resolves `{ version: BACKEND_VERSION, commit: null }` instead of the bare string. Genuinely required: with the bare string the footer would read `.version` off a string and the existing "renders the footer with the app name and version" test would fail (and `tsc` would reject the mock's type). No other line in that file changes, and `LandingPage.tsx` is not touched.
- Routes: none.
- State management: local `useState` in `AppFooter`, as TEST-08 built it.
- Design reference notes: AI freestyle. The commit span inherits the footer's existing style (0.875rem, #5f5f5f); no new style values.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (unchanged, served since TEST-09)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}`; `commit` is `unknown` when BUILD_COMMIT is unset or blank. The client exposes `{ version: "0.1.0", commit: "0123456" }` to the footer.

## Technology Selection
- Short-commit cut: chose `String.prototype.slice(0, 7)` (language standard library) over any formatting dependency, because a fixed-length prefix needs nothing more.
- Commit span in the footer: chose a plain JSX `<span>` in the existing component over a new component, because one conditional element is all the criterion asks for.
- E2E stub of the version answer: chose Playwright's built-in `page.route` (already installed) over a test backend with BUILD_COMMIT set, because the stub is deterministic and needs no extra service.
- No new dependency, module or component is introduced otherwise.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: browser check that the footer shows the short commit next to the version, and the version alone for an `unknown` commit
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }`, commit trimmed, `unknown`/blank/non-string to null, cut to 7 characters
- [A] frontend/src/api/version.test.ts: update to the new return shape; add commit tests
- [A] frontend/src/components/AppFooter.tsx: render the `app-footer-commit` span next to the version
- [A] frontend/src/components/AppFooter.test.tsx: component tests for success, version-alone, pending and failure with the commit
- [A] frontend/src/components/LandingPage.test.tsx: the version mock resolves the new object shape (one line)

No dependency changes, so no lockfile changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test-infrastructure change.

## Testing Strategy
- Unit tests: the version client's parsing (vitest, `fetch` stubbed) and the `AppFooter` component with the client mocked (React Testing Library). Frontend tests live beside their source, as TEST-08 placed them.
  - Directory: frontend/src/ (co-located `*.test.ts(x)`); backend directories backend/tests/unit/ unaffected
  - Naming: `{module}.test.ts` / `{Component}.test.tsx`, following the existing frontend tests
- Integration tests: none warranted, no repository, router or endpoint changes (testing_standards.md Section 6). Integration Tests stays ENABLED; TEST-09's `test_version_integration.py` already covers the endpoint's `commit`.
  - Directory: backend/tests/integration/
- E2E tests: criterion 1, the footer rendered on `/` in the browser with `/api/version` stubbed by `page.route`.
  - Directory: e2e/tests/
  - File: TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus the `unknown` commit edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | E2E | `shows the version and the short commit from GET /api/version in the footer`, `renders the first 7 characters of the commit next to the version once the version request resolves`, `fetchBackendVersion returns the version and the first 7 characters of the commit from GET /api/version` | — |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error | Unit | `renders the app name without a version or commit while the version request is pending`, `renders the app name without a version or commit when the version request fails`, `renders the version alone when the backend reports no commit`, `fetchBackendVersion resolves a null commit for the unknown sentinel`, `fetchBackendVersion resolves a null commit when the response has no string commit` | verifying it needs no navigation or interaction: pending and failure are render states of one component, reproduced exactly by mocking the client |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the commit next to the version once the version request resolves`, `renders the app name without a version or commit while the version request is pending`, `renders the app name without a version or commit when the version request fails` | the criterion itself names the component-test tier |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the 7-character commit next to the version | `page.route("**/api/version")` fulfils `{"version": "0.1.0", "commit": "0123456789ab"}`; go to `/`; expect `app-footer` to have text `Task Notes v0.1.0 (0123456)` and `app-footer-commit` visible. Edge spec: commit `unknown` gives `Task Notes v0.1.0` and no `app-footer-commit` | Given the backend reports commit 0123456789ab, When I open the landing page, Then the footer reads "Task Notes v0.1.0 (0123456)" |
| 2 | Pending or failed request shows no commit and no error text | covered at Unit, see Criterion coverage | Given the version endpoint is unreachable, When I open the landing page, Then the footer reads "Task Notes" with no "undefined" or error |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run AppFooter.test.tsx, Then the run passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: the stack is running with a known commit. From the repo root run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build`.
1. Open `http://localhost:8010/api/version` in a browser → the JSON shows `"commit": "0123456789ab"` and a `version` (for example `0.1.0`).
2. Open `http://localhost:5183/` → the landing page loads with the "Task Notes" heading.
3. Read the footer at the bottom of the page → it reads `Task Notes v0.1.0 (0123456)`: the version from step 1, then the first 7 characters of the commit in parentheses.
4. Open the browser dev tools, inspect the footer → a span with `data-testid="app-footer-commit"` holds ` (0123456)` and sits right after the `app-footer-version` span.

### Criterion 2: Pending or failed request shows the version alone, never `undefined` or an error
Prerequisites: the stack from Criterion 1 is running.
1. Stop the backend with `docker compose stop backend`, then open `http://localhost:5183/` → the footer reads `Task Notes` alone: no version, no commit, no `undefined`, `null` or error text.
2. Open dev tools → Network, set throttling to "Offline", reload `http://localhost:5183/` with the backend started again (`docker compose start backend`) and offline still on → the footer reads `Task Notes` with no commit and no error text while the request cannot complete.
3. Turn throttling back to "No throttling" and rebuild the backend without a commit: `docker compose up -d --build backend` with BUILD_COMMIT unset → `http://localhost:8010/api/version` shows `"commit": "unknown"`.
4. Reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`: the version alone, no parentheses, never `(unknown)`.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repo root run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read the test names in the output → they include `renders the first 7 characters of the commit next to the version once the version request resolves`, `renders the app name without a version or commit while the version request is pending` and `renders the app name without a version or commit when the version request fails`.
