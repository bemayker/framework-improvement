# Implementation Plan, TEST-10: Footer shows the build commit

## Feature
> Footer shows the build commit. The footer shows the first 7 characters of the commit reported by `GET /api/version`, next to the version TEST-08 added. Frontend only, under `frontend/src/`. It modifies the footer TEST-08 created. Depends on TEST-08 and TEST-09, both merged to main.
>
> Acceptance criteria (from the ClickUp description, task 123k99cwybm):
> 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
> 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
> 3. A component test covers the success, pending and failure paths.

## Acceptance Criteria
- [ ] 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
- [ ] 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
- [ ] 3. A component test covers the success, pending and failure paths.

## Re-Plan Feedback
- Comment (tracker): 69 comments on the ticket, all `mayker-dev:` framework notes from earlier runs, 0 human comments (count relayed by the dispatching session, which read the tracker) → Addressed by: not acted on, because none amends or contradicts the three criteria above.
- Merged since the last plan: n/a (fresh plan, no earlier TEST-10 plan exists; planned against main at 88dc63ac, which already carries TEST-08 and TEST-09).
- Decision D1 (dispatch condition, criterion 2 against TEST-08): the version and the commit arrive in the same `GET /api/version` response, so while it is pending or after it fails there is no version to show. Criterion 2's "the version alone" is read as "the footer TEST-08 already renders, with no commit segment": `Task Notes` alone while pending or failed, exactly TEST-08's behaviour, and `Task Notes v{version}` with no commit whenever the version resolved but the commit did not. Never `undefined`, `null`, `unknown`, an empty `()` or error text. Recorded under `## Scope changes`.
- Decision D2 (dispatch condition, TEST-09's `unknown` commit): TEST-09 answers `commit: "unknown"` when `BUILD_COMMIT` is unset (`backend/app/core/config.py` `DEFAULT_BUILD_COMMIT`), and no CI sets it yet, so this is the common case. The client maps `unknown` (and an empty, missing or non-string `commit`) to a null commit and the footer shows the version alone, `Task Notes v0.1.0`, mirroring how TEST-08 treats the `unknown` version. Slicing `unknown` to 7 characters would print `unknown`, a word that reads like a commit, which is why the mapping is explicit. Recorded under `## Scope changes`.
- Decision D3 (no-version case): a commit is shown only next to a version. When the version is null (the backend's `unknown` version sentinel) the footer stays `Task Notes`, even if a commit is present, because criterion 1 places the commit "next to the version" and there is none to sit next to. Recorded under `## Scope changes`.
- Decision D4 (missing commit field): a response whose `version` is valid but whose `commit` is missing or not a string resolves with a null commit instead of throwing, so an older backend still shows its version. Only an invalid `version` keeps throwing, as TEST-08 defined. Recorded under `## Scope changes`.

## Plan Overview
Frontend only. Extend the existing version client (`frontend/src/api/version.ts`) to return both fields of the one `GET /api/version` response, renamed from `getBackendVersion` to `getBackendBuildInfo` because it no longer returns only the version, and extend `AppFooter.tsx` to render the commit's first 7 characters in its own span after the version span. No backend change: TEST-09 already serves `commit` (first 12 characters of `BUILD_COMMIT`, or `unknown`). `LandingPage.tsx` is NOT modified; only its test file changes, because it mocks the renamed client function. TEST-08's E2E spec asserts the exact footer text and is made commit-aware so it stays true once a backend runs with `BUILD_COMMIT` set.

## Frontend Plan
- Components to create/modify:
  `frontend/src/api/version.ts`: replace `getBackendVersion(): Promise<string | null>` with `getBackendBuildInfo(): Promise<BackendBuildInfo>`, exporting `type BackendBuildInfo = { version: string | null; commit: string | null }`. One fetch of `${API_BASE_URL}/api/version`, unchanged error handling for a non-OK response and for a missing or non-string or empty `version` (throws). `version` is null for the `unknown` sentinel (as today). `commit` is null when it is missing, not a string, empty, or equal to the backend sentinel `unknown` (constant `BACKEND_UNKNOWN_COMMIT`, with a comment pointing at `DEFAULT_BUILD_COMMIT` in `backend/app/core/config.py`); otherwise the string as received (the backend already cut it to 12).
  `frontend/src/components/AppFooter.tsx`: state becomes `BackendBuildInfo | null` (null while pending and after a failure). Render `{APP_NAME}`, then the existing `<span data-testid="app-footer-version"> v{version}</span>` when version is non-null, then, only when version AND commit are non-null, a sibling `<span data-testid="app-footer-commit"> ({commit.slice(0, COMMIT_DISPLAY_LENGTH)})</span>` with `COMMIT_DISPLAY_LENGTH = 7`. Resulting text: `Task Notes v0.1.0 (abc1234)`. The `isMounted` guard and the catch branch stay; the catch sets null. The existing comment about loading and failure looking the same is kept and extended to say the commit follows the same rule.
- Routes: none.
- State management: local `useState` in `AppFooter`, as today; no new store.
- Design reference notes: AI freestyle (Design Reference mode NONE). The commit span inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`); no new style values.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (existing, TEST-05 and TEST-09; consumed, not changed)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}` with `commit` the first 12 characters of `BUILD_COMMIT`, or `{"version": "0.1.0", "commit": "unknown"}` when `BUILD_COMMIT` is unset or blank. The footer displays `commit.slice(0, 7)`, so `0123456789ab` renders as `(0123456)`.
- Client contract after this change: `getBackendBuildInfo()` resolves `{ version: "0.1.0", commit: "0123456789ab" }`, or `{ version: "0.1.0", commit: null }` for an `unknown`, empty, missing or non-string commit, or `{ version: null, commit: ... }` for the `unknown` version; rejects on a non-OK status or an invalid `version`.

## Technology Selection
- Commit shortening: chose `String.prototype.slice(0, 7)` (standard library) over any formatting helper or dependency; nothing else is needed.
- No net-new component, module or dependency: the change extends the existing `version.ts` client and `AppFooter.tsx` component, so no further rung applies.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus the `unknown`-commit edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script per build-feature Section 14 step 3

### Modified files
- [A] frontend/src/api/version.ts: rename getBackendVersion to getBackendBuildInfo, return version and commit, map the unknown, empty, missing or non-string commit to null
- [A] frontend/src/api/version.test.ts: update existing tests to the new return shape and add the commit tests named in Criterion coverage
- [A] frontend/src/components/AppFooter.tsx: render the first 7 characters of the commit in an app-footer-commit span after the version, only when version and commit are both present
- [A] frontend/src/components/AppFooter.test.tsx: mock getBackendBuildInfo, update the existing tests to the new shape, add the success, pending, failure and unknown-commit tests named in Criterion coverage
- [A] frontend/src/components/LandingPage.test.tsx: mock getBackendBuildInfo instead of getBackendVersion (lines 5, 13, 30 and 31 only); its footer assertion stays as is with a null commit
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: line 16's exact footer text becomes commit-aware, expecting the 7-character commit segment when the live response carries a commit other than unknown

No dependency changes, so no lockfile entry. `README.md` and `docs/DEVELOPMENT.md` need no edit: the feature changes no project structure, run configuration, dependency or test infrastructure. `frontend/src/components/LandingPage.tsx` is deliberately not in this manifest. TEST-08's Gherkin and manual UAT files are not updated: their exact footer text stays true while `BUILD_COMMIT` is unset, which is every environment today.

## Testing Strategy
- Unit tests: the client's response mapping (version and commit, sentinels, missing and non-string commit) and the footer component's render states, with the client mocked.
  - Directory: beside the component and client in `frontend/src/` (Vitest, per `.claude/project-standards.md` Layout; the `backend/tests/unit/` directory in CLAUDE.md is the backend's)
  - Naming: `{Module}.test.ts` / `{Component}.test.tsx`
- Integration tests: none for this feature. Enabled per CLAUDE.md, but the change adds no repository, model, migration or endpoint; TEST-09's existing integration tests already cover the `commit` field of `GET /api/version`.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: no TEST-10 spec, because no criterion's verification needs navigation or interaction (see Criterion coverage). The existing `e2e/tests/TEST-08_footer_app_version.spec.ts` is updated so its exact-text assertion holds when the live backend reports a real commit: read `commit` from the same live response, and expect `Task Notes v{version} ({first 7 of commit})` when it is a non-empty string other than `unknown`, else `Task Notes v{version}`. Its test titles are unchanged.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts (modified)
- UAT scenarios: one scenario per criterion plus the `unknown`-commit edge case.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | Unit | `renders the first 7 characters of the commit next to the version`, `returns the version and the commit from GET /api/version` | verifying it needs no navigation or interaction: it is a render of one response, checked in the component with the client mocked and in the client with fetch stubbed |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error | Unit | `renders no commit and no undefined text while the version request is pending`, `renders no commit and no error text when the version request fails`, `renders the version alone when the backend reports the commit as unknown`, `returns a null commit when the backend reports the unknown commit sentinel`, `returns a null commit when the response carries no string commit` | verifying it needs no navigation or interaction: pending and failure are client states, reproduced deterministically with a never-settling and a rejected mock |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the commit next to the version`, `renders no commit and no undefined text while the version request is pending`, `renders no commit and no error text when the version request fails` | the criterion itself names a component test, which is the unit tier in this project (Vitest with Testing Library) |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the first 7 characters of the commit next to the version | covered at Unit, see Criterion coverage | Given the backend runs with BUILD_COMMIT `0123456789abcdef0123456789abcdef01234567` When I open the landing page Then the footer reads `Task Notes v0.1.0 (0123456)` |
| 2 | Pending or failed request shows the version alone, never `undefined` or an error | covered at Unit, see Criterion coverage | Given `/api/version` is blocked When I open the landing page Then the footer reads `Task Notes` with no `undefined`, no `()` and no error text |
| 3 | A component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend checkout When I run the AppFooter component tests Then the run passes |

## Manual verification plan
Base URL for every step: http://localhost:5183 (CLAUDE.md E2E Base URL), with the backend reachable by the frontend as in TEST-08's UAT script. The version value below is whatever `backend/pyproject.toml` declares; `0.1.0` is today's value.

### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version
Prerequisites: backend started with the environment variable `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567`; frontend dev server running.
1. Open `http://localhost:8010/api/version` (the default `API_BASE_URL` in `frontend/src/api/baseUrl.ts`, or the `VITE_API_BASE_URL` you set) in the browser → the JSON reads `{"version":"0.1.0","commit":"0123456789ab"}`.
2. Navigate to `http://localhost:5183/` → the landing page shows the `Task Notes` heading and the footer at the bottom.
3. Read the footer → it reads exactly `Task Notes v0.1.0 (0123456)`: the version, a space, then the first 7 characters of the commit in parentheses.
4. In DevTools, inspect the footer → a `span` with `data-testid="app-footer-commit"` holds ` (0123456)`, right after the `app-footer-version` span.
5. Restart the backend with `BUILD_COMMIT` unset, then reload `http://localhost:5183/` → the footer reads exactly `Task Notes v0.1.0`, with no `unknown`, no `unknow` and no empty `()` (decision D2).

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: backend and frontend running as in Criterion 1, with `BUILD_COMMIT` set; Chrome DevTools open on the Network tab.
1. In DevTools, open Network request blocking, add the pattern `*/api/version`, enable it, and reload `http://localhost:5183/` → the footer reads exactly `Task Notes`: no version, no commit, no `undefined`, no `null`, no error text (decision D1: the version and commit arrive together, so neither exists after a failure).
2. Disable the blocking pattern, set network throttling to `Slow 3G`, and reload `http://localhost:5183/` → while the `/api/version` request is still listed as pending, the footer reads `Task Notes` only; once it completes the footer becomes `Task Notes v0.1.0 (0123456)`, with no intermediate `undefined` text at any point.
3. Set throttling back to `No throttling` → nothing else changes on the page.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: a checkout of the feature branch with frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: no failed or errored test on its summary line, exit code 0.
2. Read the test titles in the output → `renders the first 7 characters of the commit next to the version`, `renders no commit and no undefined text while the version request is pending` and `renders no commit and no error text when the version request fails` are among them, all passing.
3. Run `npm --prefix frontend test -- src/api/version.test.ts` → the run passes: no failed or errored test on its summary line, exit code 0.

## Scope changes

- 2026-12-05 D1: criterion 2's "the version alone" while pending or failed is read as TEST-08's existing footer with no commit segment, so frontend/src/components/AppFooter.tsx shows `Task Notes` alone while /api/version is pending or failed and `Task Notes v{version}` whenever the version resolved but the commit did not. Reason: the version and the commit arrive in the same GET /api/version response, so no version exists to show while it is pending or after it fails.
- 2026-12-05 D2: frontend/src/api/version.ts maps TEST-09's `unknown` commit sentinel to a null commit and frontend/src/components/AppFooter.tsx then shows the version alone. Reason: no CI sets BUILD_COMMIT yet, so `unknown` is the common case, and slicing it to 7 characters would print `unknown` as if it were a commit.
- 2026-12-05 D3: frontend/src/components/AppFooter.tsx shows the commit only next to a resolved version, never on its own. Reason: criterion 1 places the commit next to the version, and with the unknown version sentinel there is none to sit next to.
- 2026-12-05 D4: frontend/src/api/version.ts resolves a null commit instead of throwing when `commit` is missing, empty or not a string, and keeps throwing only for an invalid `version`. Reason: an older backend without the field must still show its version, which criterion 2 protects.
