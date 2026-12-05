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
- Comment (tracker): none actionable. 72 tracker comments were read by the dispatching session; all are framework run notes and no human replied, so no comment changes this plan.
- Merged since the last plan: n/a (fresh plan, no earlier plan exists; plan base is main at 92e2b3f0992af658527a93e2d4f4515235ee89fd, with TEST-08 and TEST-09 merged).
- Assumption (criterion 2, per user_story_alignment.md Section 4): on main, the version TEST-08 shows comes from the SAME `GET /api/version` request as the commit (`frontend/src/api/version.ts` reads `version` from that one response, and `AppFooter.tsx` renders `Task Notes` with ` v{version}` appended only once it resolves). So while that request is pending, or when it fails (network error, non-2xx, malformed body), there is no version to show either. "The version alone" is read as "whatever TEST-08's footer shows without a commit": exactly `Task Notes` while pending or on failure, which is TEST-08's existing fallback, and never `undefined`, `null`, `unknown`, an empty `()` or an error message. When the request succeeds with a version but no usable commit, the footer shows `Task Notes v{version}` with no commit suffix. No second request is introduced and no placeholder text is invented. → Addressed by: Frontend Plan and criterion 2's tests.
- Assumption (no usable commit): TEST-09's backend reports `commit: "unknown"` when BUILD_COMMIT is unset or blank (`backend/app/core/config.py` DEFAULT_BUILD_COMMIT), which is the state of every local and E2E stack. The client treats `"unknown"`, an empty string, and a missing or non-string `commit` field as no commit (null), mirroring how it already treats the `"unknown"` version sentinel, so the footer never prints `(unknown)`. A missing commit does not make the request a failure: the version still shows. → Addressed by: API client change and its unit tests.
- Assumption (format): "next to the version" is rendered as `Task Notes v0.1.0 (abc1234)`, the short commit in parentheses after the version, separated by one space. The commit is shown only when a version is shown. → Addressed by: Frontend Plan.

## Plan Overview
Frontend-only change. The version API client (`frontend/src/api/version.ts`) is extended to return both the version and the commit (cut to its first 7 characters) from the one `GET /api/version` response, and `AppFooter.tsx` appends ` ({commit})` after ` v{version}` when both are present. Pending and failure states keep TEST-08's existing `Task Notes` fallback. Existing tests that mock the client are updated to the new return shape; component tests cover success, pending and failure; one E2E spec verifies the commit in the real page with a stubbed `/api/version` response, plus one edge-case spec. No backend, dependency or configuration change.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: replace `getBackendVersion(): Promise<string | null>` with `getBackendBuild(): Promise<BackendBuild>`, where `export type BackendBuild = { version: string | null; commit: string | null }`. Same single fetch of `${API_BASE_URL}/api/version`, same throwing behaviour on network error, non-OK status and a body without a string `version` (the error paths are unchanged). `version` keeps today's rule (empty or `"unknown"` becomes null). `commit`: a non-empty string other than `"unknown"` becomes `commit.slice(0, 7)` (export the constant `SHORT_COMMIT_LENGTH = 7`); an empty string, `"unknown"`, or a missing or non-string field becomes null. Keep the existing comment style (no JSDoc requirement in TypeScript per project standards; the current doc comment on the function is updated to the new return).
  - `frontend/src/components/AppFooter.tsx`: hold `BackendBuild | null` in state instead of `string | null`, call `getBackendBuild()`, and render `{APP_NAME}`, then ` v{version}` when version is non-null, then ` ({commit})` when both version and commit are non-null. Pending and catch paths leave state null, so the footer renders `Task Notes` alone. Keep `data-testid="app-footer"`, the `<footer>` element (contentinfo landmark) and `footerStyle` unchanged.
  - `frontend/src/components/AppFooter.test.tsx`: switch the mock to `getBackendBuild`, keep every existing case (adapted to the object shape), add the commit cases listed under Testing Strategy.
  - `frontend/src/api/version.test.ts`: switch to `getBackendBuild`, adapt the existing cases, add the commit cases.
  - `frontend/src/components/LandingPage.test.tsx`: its `vi.mock("../api/version")` names `getBackendVersion`; switch it to `getBackendBuild` resolving `{ version: BACKEND_VERSION, commit: null }` so its existing footer assertion keeps passing. No change to `LandingPage.tsx`.
- Routes: none (landing page `/` only).
- State management: local `useState` in `AppFooter`, as today.
- Design reference notes: AI freestyle (Design Reference mode NONE). The commit suffix inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`); no new styles.

## Backend Plan
No backend changes required. `GET /api/version` already returns `commit` (TEST-09, `backend/app/schemas/version.py`).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (existing, TEST-09; consumed unchanged)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}` (commit is at most 12 characters; `"unknown"` when BUILD_COMMIT is unset). The client exposes `{ version: "0.1.0", commit: "0123456" }` to the footer.

## Technology Selection
- Commit shortening: chose the standard `String.prototype.slice(0, 7)` over any helper or dependency, because the language's standard library covers it.
- Response handling: chose to extend the existing `frontend/src/api/version.ts` client (already installed `fetch`, existing type guard) over a second client module or a data-fetching library, because the commit arrives in the same response the client already reads.
- No net-new component, module or dependency is introduced otherwise; the only new file is the E2E spec, built on the installed `@playwright/test` (its `page.route` fulfil covers the stubbed response).

## File Manifest
<!-- Phase tags are the template's; [A] Frontend Plan, [D] Testing Strategy, [G] Acceptance Test Outline. -->
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: E2E spec, footer shows the 7-character commit next to the version (stubbed /api/version), plus the failure edge case
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: getBackendVersion becomes getBackendBuild returning version and 7-character commit
- [A] frontend/src/components/AppFooter.tsx: render the short commit after the version when both are present
- [A] frontend/src/components/AppFooter.test.tsx: component tests for success, pending and failure paths with the commit
- [A] frontend/src/api/version.test.ts: client tests adapted to getBackendBuild plus commit cases
- [A] frontend/src/components/LandingPage.test.tsx: mock switched to getBackendBuild so the existing footer assertion keeps passing

No dependency changes, so no lockfile is touched. No change to project structure, run configuration, dependencies or test infrastructure, so neither README.md nor docs/DEVELOPMENT.md needs an edit.

## Testing Strategy
- Unit tests: Vitest, beside the file they cover (project standards Layout). Client: `getBackendBuild` commit shortening, sentinel and missing-field handling, existing error paths. Component: `AppFooter` success, pending and failure renders.
  - Directory: frontend/src/ (beside the source file; backend/tests/unit/ is the backend's)
  - Naming: {Component}.test.tsx and {module}.test.ts
- Integration tests: not warranted; no repository, model, migration or endpoint changes (backend untouched).
  - Directory: backend/tests/integration/ (unused by this item)
- E2E tests: criterion 1 in the browser with `/api/version` fulfilled by `page.route` with a fixed body, so the result does not depend on the stack's BUILD_COMMIT; plus one edge-case spec with the request aborted.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-10_footer_build_commit.spec.ts
  - Spec titles: `shows the first 7 characters of the build commit next to the version`, `shows the app name without undefined when /api/version fails`
- UAT scenarios: one per criterion plus the "BUILD_COMMIT unset" edge case.
  - Directory: e2e/uat/scenarios/

Unit test titles the builder writes exactly:
- AppFooter.test.tsx: `renders the first 7 characters of the commit next to the version`, `renders the app name alone while the build request is pending`, `renders the app name alone when the build request fails`, `renders the version alone when the backend reports no commit`, plus the existing cases adapted.
- version.test.ts: `returns the commit cut to its first 7 characters`, `returns a null commit when the backend reports its unknown sentinel`, `returns a null commit when the commit field is missing`, plus the existing cases adapted.

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added. | E2E | `shows the first 7 characters of the build commit next to the version`, `renders the first 7 characters of the commit next to the version`, `returns the commit cut to its first 7 characters` | — |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error. | Unit | `renders the app name alone while the build request is pending`, `renders the app name alone when the build request fails`, `renders the version alone when the backend reports no commit`, `returns a null commit when the backend reports its unknown sentinel` | verifying it needs no navigation or interaction: it is the footer's render for a pending or rejected client promise, which a component test controls exactly and a browser cannot hold pending deterministically |
| 3 | A component test covers the success, pending and failure paths. | Unit | `renders the first 7 characters of the commit next to the version`, `renders the app name alone while the build request is pending`, `renders the app name alone when the build request fails` | the criterion is itself the existence of a component test; the Vitest component tests are its coverage |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the first 7 commit characters next to the version | `page.route("**/api/version")` fulfils a 200 JSON body with version `0.1.0` and commit `0123456789ab`; go to `/`; expect `app-footer` to have text `Task Notes v0.1.0 (0123456)` and not to contain `0123456789` | Given the backend runs with a build commit set, When I open the landing page, Then the footer shows the version followed by the first 7 characters of the commit |
| 2 | Pending or failed request shows the version alone, never undefined or an error | covered at Unit, see Criterion coverage (edge-case spec aborts the request and asserts `Task Notes` without `undefined`) | Given the backend is unreachable, When I open the landing page, Then the footer shows `Task Notes` with no `undefined`, `null` or error text |
| 3 | A component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter component tests, Then they pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
Prerequisites: Docker running; from the repo root, start the stack with a known commit: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build`.
1. Open `http://localhost:8010/api/version` in the browser → the JSON shows `"version": "0.1.0"` and `"commit": "0123456789ab"`.
2. Open `http://localhost:5183/` → the landing page with the `Task Notes` title loads.
3. Scroll to the footer at the bottom of the page → it reads exactly `Task Notes v0.1.0 (0123456)`: the version, a space, then the first 7 characters of the commit in parentheses, and not the 12-character `0123456789ab`.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
Prerequisites: the stack from Criterion 1 is running.
1. Run `docker compose stop backend`, then reload `http://localhost:5183/` → the footer reads exactly `Task Notes`, with no `v`, no parentheses, and no `undefined`, `null`, `unknown` or error text.
2. Open the browser DevTools Network tab, set throttling to `Slow 3G`, run `docker compose start backend`, and reload `http://localhost:5183/` → while the `/api/version` request is still pending the footer reads `Task Notes`; once it completes it reads `Task Notes v0.1.0 (0123456)`.
3. Restart the stack without a commit: `docker compose down`, then `docker compose up -d --build` with BUILD_COMMIT unset, and reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`, with no `(unknown)` suffix.

### Criterion 3: A component test covers the success, pending and failure paths.
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read the test titles in the output → it lists `renders the first 7 characters of the commit next to the version`, `renders the app name alone while the build request is pending` and `renders the app name alone when the build request fails`.
