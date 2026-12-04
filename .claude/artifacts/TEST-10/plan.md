# Implementation Plan, TEST-10: Footer shows the build commit

## Feature
> A small frontend feature. It needs TEST-08's footer and TEST-09's endpoint, so it cannot start until both are done.
>
> **What:** The landing page footer shows the short build commit next to the version.
>
> **Acceptance criteria**
> 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
> 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
> 3. A component test covers the success, pending and failure paths.
>
> **Notes:** Frontend only, under `frontend/src/`. Modifies the footer TEST-08 creates. Depends on: TEST-08, TEST-09.

## Acceptance Criteria
- [ ] 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
- [ ] 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
- [ ] 3. A component test covers the success, pending and failure paths.

## Re-Plan Feedback
- Comment (tracker): 64 comments read by the dispatching session, all mayker-dev bot PR-link notes from earlier runs → Addressed by: nothing to act on; none states a requirement, so none overrides the description.
- Assumption (criterion 2, reading of "the version alone"): version and commit arrive in the same `GET /api/version` response, so while that request is pending, or when it fails, there is no version to show either. The footer therefore renders exactly what TEST-08 renders in those states, `Task Notes` with no version, no commit, no `undefined` and no error text. "The version alone" is read as "the footer without any commit": the only state where the footer literally shows `Task Notes v{version}` without a commit is a successful response whose commit is unusable (next line). TEST-08's pending and failure behaviour is kept unchanged, and no second request is made for the commit.
- Assumption (missing, blank or `unknown` commit): no CI workflow passes `BUILD_COMMIT`, and the backend reports its default `unknown` when the variable is unset or blank (`backend/app/core/config.py` `DEFAULT_BUILD_COMMIT`). The API client treats a commit that is absent, not a string, blank after trimming, or exactly `unknown` as no commit (`null`), the same rule it already applies to `version`. The footer then shows `Task Notes v{version}` with no commit and no empty parentheses. So on today's CI and compose stack the footer shows the version alone, and the commit appears only where `BUILD_COMMIT` is set.
- Assumption (commit without a usable version): when the version is unusable, the client keeps returning `null` exactly as TEST-08 does and the footer shows `Task Notes` alone; a commit is never shown without the version it sits next to.
- Assumption (truncation): the backend already cuts the commit to 12 characters (`version_service.py` `COMMIT_LENGTH`); the footer takes the first 7 of whatever it receives (`slice(0, 7)`), so a commit shorter than 7 characters is shown whole.
- Assumption (format): the commit is rendered in parentheses after the version, `Task Notes v0.1.0 (abc1234)`, in its own `<span data-testid="app-footer-commit">` so tests can assert its presence and absence by test id.
- Assumption (TEST-08's E2E spec): `e2e/tests/TEST-08_footer_app_version.spec.ts` asserts the footer text exactly (`Task Notes v{version}`). It passes today only because the E2E backend reports `unknown`; on a stack with `BUILD_COMMIT` set it would fail because of this feature. Its one exact assertion is relaxed to accept an optional ` (xxxxxxx)` suffix. This is the only edit outside the footer slice.

## Plan Overview
Frontend only. The version API client (`frontend/src/api/version.ts`) returns the version together with a normalized commit instead of the version string alone; `AppFooter` renders the first 7 characters of that commit after the version when one is present, and keeps TEST-08's rendering in every other state. The existing tests that mock or assert the client's old return shape are updated. No backend, routing, state-library or dependency change.

## Frontend Plan
- Components to create/modify: `frontend/src/api/version.ts` (return type becomes `BackendVersion | null`, where `BackendVersion` is `{ version: string; commit: string | null }`; the commit is normalized to `null` when absent, not a string, blank after trimming, or `unknown`; a non-OK response still throws and an unusable version still returns `null`, both unchanged); `frontend/src/components/AppFooter.tsx` (state holds `BackendVersion | null`; renders `Task Notes`, then ` v{version}` when a version is known, then ` ` plus `<span data-testid="app-footer-commit">({commit.slice(0, 7)})</span>` when a commit is known; the 7 is a named constant `SHORT_COMMIT_LENGTH`).
- Routes: none.
- State management: local `useState` in `AppFooter`, as TEST-08 already does; the `isMounted` guard and the swallowed rejection stay.
- Design reference notes: AI freestyle. The commit inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`); no new style values.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05 and TEST-09; unchanged)
- Request: none
- Response: `{"version": "0.1.0", "commit": "abc1234def56"}`; `commit` is `"unknown"` when `BUILD_COMMIT` is unset or blank.
- Frontend client contract: `fetchBackendVersion(): Promise<BackendVersion | null>`; resolves `{ version: "0.1.0", commit: "abc1234def56" }`, or `{ version: "0.1.0", commit: null }` for an unusable commit, or `null` for an unusable version; rejects on a non-OK response or a network error.

## Technology Selection
- Short commit display: chose `String.prototype.slice(0, 7)` from the standard library over any helper or dependency, because it covers the need in one call.
- No net-new component, module or dependency: the feature extends the existing `version.ts` client and `AppFooter` component, and the new E2E spec reuses the installed `@playwright/test` with `page.route` for deterministic responses.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: browser spec for criterion 1 plus one edge-case spec (commit reported as `unknown`), both with `/api/version` fulfilled through `page.route` so the result does not depend on `BUILD_COMMIT`
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus one edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: the copy of the manual UAT script build-feature writes

### Modified files
- [A] frontend/src/api/version.ts: return `BackendVersion | null` with a normalized `commit`
- [A] frontend/src/api/version.test.ts: update the existing client tests to the new return shape and add the commit normalization tests
- [A] frontend/src/components/AppFooter.tsx: render the first 7 characters of the commit next to the version
- [A] frontend/src/components/AppFooter.test.tsx: update the mocks to the new shape; add the success-with-commit and unusable-commit tests; keep the pending and failure tests
- [A] frontend/src/components/LandingPage.test.tsx: update the `fetchBackendVersion` mock value from a string to `{ version: "7.8.9", commit: null }` so the existing footer assertion keeps its meaning (test file only; `LandingPage.tsx` is not touched)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: relax the one exact footer assertion to accept an optional ` (xxxxxxx)` commit suffix

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `fetchBackendVersion` commit normalization (usable, absent, non-string, blank, `unknown`) with `fetch` stubbed; `AppFooter` component rendering in the success-with-commit, success-without-commit, pending and failure states with the client mocked.
  - Directory: next to the source, as the existing frontend tests are (`frontend/src/api/`, `frontend/src/components/`)
  - Naming: `{module}.test.ts(x)`, as the existing frontend tests are
- Integration tests: not warranted; no repository, model, migration or endpoint changes (TEST-09 already covers `GET /api/version` at integration level).
  - Directory: backend/tests/integration/
- E2E tests: criterion 1 in the browser against the running frontend, plus one edge-case spec where the commit is `unknown`; `/api/version` is fulfilled through `page.route`.
  - Directory: e2e/tests/
  - File: TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one scenario per criterion plus one edge case (commit `unknown`).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added. | E2E | `shows the version and the short build commit in the footer on the landing page`, `renders the version and the first 7 characters of the commit` | — |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error. | Unit | `renders the app name alone while the version request is pending`, `renders the app name alone when the version request fails`, `renders the version alone when the backend reports no usable commit`, `returns a null commit when the response carries no usable commit` | verifying it needs no navigation or interaction: it is the component's render in three request states, which a mocked client drives deterministically and a browser could only reach by intercepting the request |
| 3 | A component test covers the success, pending and failure paths. | Unit | `renders the version and the first 7 characters of the commit`, `renders the app name alone while the version request is pending`, `renders the app name alone when the version request fails` | verifying it needs no navigation or interaction: the criterion itself asks for a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the first 7 characters of the commit next to the version | Fulfill `/api/version` with `{"version":"0.1.0","commit":"abc1234def56"}`, open `/`, expect `app-footer` to have text `Task Notes v0.1.0 (abc1234)` | Given the backend reports version 0.1.0 and commit abc1234def56, When I open the landing page, Then the footer reads Task Notes v0.1.0 (abc1234) |
| 2 | Pending or failed request shows the version alone | covered at Unit, see Criterion coverage; edge-case spec: fulfill with commit `unknown`, expect `Task Notes v0.1.0` and no `app-footer-commit` | Given the version request fails, When I open the landing page, Then the footer reads Task Notes with no undefined or error text |
| 3 | Component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter component tests, Then the success, pending and failure tests pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from GET /api/version, next to the version
Prerequisites: Docker running; from the repo root, start the stack with the commit set: `BUILD_COMMIT=abc1234def5678 docker compose up -d --build` (backend on http://localhost:8010, frontend on http://localhost:5183). `backend/pyproject.toml` declares version 0.1.0 (substitute its value if it has changed).
1. Run `curl http://localhost:8010/api/version` in a terminal → it prints `{"version":"0.1.0","commit":"abc1234def56"}` (the backend cuts the commit to 12 characters).
2. Open http://localhost:5183/ in a browser → the landing page shows the heading Task Notes, the note form and the note list.
3. Scroll to the footer at the bottom of the page and read it → it reads exactly `Task Notes v0.1.0 (abc1234)`: the version, a space, and the first 7 characters of the commit in parentheses.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never undefined or an error
Prerequisites: the stack from Criterion 1 is running; Chrome or Edge with DevTools.
1. On http://localhost:5183/ open DevTools, Network tab, right-click any request, choose Block request URL and edit the pattern to `*/api/version` → the pattern is listed and enabled in the Network request blocking panel.
2. Reload the page and read the footer → it reads exactly `Task Notes`: no commit, no parentheses, no `undefined`, no `null`, no error text.
3. Remove the block pattern, set throttling to Slow 3G and reload while watching the footer → while /api/version is pending the footer reads `Task Notes`, then changes to `Task Notes v0.1.0 (abc1234)` when the response arrives.
4. Reset throttling to No throttling, then from the repo root restart the stack without the commit: `docker compose up -d --build` with `BUILD_COMMIT` unset → `curl http://localhost:8010/api/version` prints `"commit":"unknown"`.
5. Reload http://localhost:5183/ and read the footer → it reads exactly `Task Notes v0.1.0`: the version alone, with no `unknown` and no empty parentheses.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repo root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. In the output, find `renders the version and the first 7 characters of the commit`, `renders the app name alone while the version request is pending` and `renders the app name alone when the version request fails` → all three are listed as passed.
