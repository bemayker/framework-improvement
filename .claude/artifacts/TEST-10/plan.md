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
- [ ] The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
- [ ] While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
- [ ] A component test covers the success, pending and failure paths.

## Plan Overview
Frontend only. Verified against main@70851f61: `GET /api/version` already returns `{"version": "...", "commit": "..."}` (TEST-09: `backend/app/schemas/version.py`, `commit` is `BUILD_COMMIT` cut to 12 characters, `"unknown"` when unset, which is also docker-compose.yml's default). The frontend client `frontend/src/api/version.ts` (TEST-08) reads only `version`, and `frontend/src/components/AppFooter.tsx` renders `Task Notes` plus `<span data-testid="app-version"> v{version}</span>` once the version resolves.

This item:
1. Replaces the client's `getBackendVersion(): Promise<string | null>` with `getBackendBuildInfo(): Promise<BackendBuildInfo>`, where `BackendBuildInfo = { version: string | null; commit: string | null }`. One request, as today. `version` keeps TEST-08's exact rules (throw on non-OK, network error, or a non-string `version`; null for blank or the `unknown` sentinel). `commit` is the trimmed string, or null when the field is missing, not a string, blank, or the `unknown` sentinel. A bad or missing `commit` never rejects the call: it must not cost the user the version.
2. AppFooter stores the build info and renders, only when the version is non-null and the commit is non-null, a sibling `<span data-testid="app-commit"> ({commit.slice(0, 7)})</span>` right after the `app-version` span. The cut to 7 characters lives in the component (the backend sends 12), so the component test asserts it.
3. Updates the two existing test files that mock the old function name (`AppFooter.test.tsx`, `LandingPage.test.tsx`).

Rendered success state: `Task Notes v0.1.0 (0123456)`. The `app-version` span text stays exactly ` v0.1.0`, so TEST-04's and TEST-08's E2E specs (`toHaveText(" v${backendVersion}")`, `toContainText("Task Notes v...")`) keep passing unchanged.

Assumptions (no tracker comments exist on this item; recorded per `user_story_alignment.md` Section 4):
- Criterion 2's "the version alone": while the request is pending or after it fails, the version itself is not known either, so the footer keeps TEST-08's rendering for those states (the app name `Task Notes`, no version, no commit) and never shows `undefined`, `unknown` or an error text. The literal "version alone" state is the one where the version resolved but the commit is unusable (`unknown`, blank or missing): the footer then shows `Task Notes v0.1.0` with no commit span.
- The commit is shown only next to a version: when the version is unusable but a commit is present, the footer shows the app name alone (the criterion places the commit "next to the version").
- Format: a space, then the 7 characters in parentheses, `(0123456)`, inheriting the footer's existing style. No new styling.

## Frontend Plan
- Components to create/modify: `frontend/src/api/version.ts` (client: `getBackendBuildInfo`, `BackendBuildInfo` type, commit normalization), `frontend/src/components/AppFooter.tsx` (state holds `BackendBuildInfo | null`; renders the `app-commit` span; `SHORT_COMMIT_LENGTH = 7`).
- Routes: none (the footer renders on `/` through the unchanged `frontend/src/components/LandingPage.tsx`).
- State management: local `useState<BackendBuildInfo | null>(null)` in AppFooter, set once from the mount-time request, keeping TEST-08's `isMounted` guard and its swallow-on-failure `.catch`.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (existing, TEST-05 and TEST-09; unchanged by this item)
- Request: no body, no parameters
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}`, both strings; `commit` is `"unknown"` when `BUILD_COMMIT` is unset or blank. Frontend client contract after this item: `getBackendBuildInfo(): Promise<{ version: string | null; commit: string | null }>`, rejecting on a non-OK status, a network error or a non-string `version`.

## Technology Selection
- Short commit: chose `String.prototype.slice(0, 7)` (standard library) over any formatting dependency; no new component, module or dependency is introduced, the change extends the existing TEST-08 client and footer with the installed React, Vitest and Testing Library.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/api/version.ts: replace `getBackendVersion` with `getBackendBuildInfo` returning `{ version, commit }`; add the commit normalization (trim; null for missing, non-string, blank or `unknown`)
- [A] frontend/src/api/version.test.ts: retarget the existing cases to `getBackendBuildInfo`; add the commit cases
- [A] frontend/src/components/AppFooter.tsx: hold the build info; render `<span data-testid="app-commit"> ({first 7 chars})</span>` after the version span when both are known
- [A] frontend/src/components/AppFooter.test.tsx: mock `getBackendBuildInfo`; success, pending, failure and unusable-commit cases
- [A] frontend/src/components/LandingPage.test.tsx: mock `getBackendBuildInfo` instead of `getBackendVersion` (its footer test resolves `{ version: "9.8.7", commit: null }`); no other change
No dependency changes, so no lockfile. README.md and docs/DEVELOPMENT.md need no edit: no project structure, run configuration, dependency or test infrastructure change.
No E2E spec: every criterion is covered at unit level (see Criterion coverage); the existing TEST-04 and TEST-08 specs stay valid unchanged because the `app-version` span text is unchanged.

## Testing Strategy
- Unit tests: Vitest + Testing Library, colocated per the project layout (`frontend/src/**/X.test.ts(x)`).
  - Client (`frontend/src/api/version.test.ts`): version and commit returned; commit `unknown`, blank, missing and non-string each give a null commit while the version is kept; existing error cases unchanged.
  - Component (`frontend/src/components/AppFooter.test.tsx`): success with a 12-character commit renders exactly the first 7; pending renders `Task Notes` with no version or commit span; failure renders `Task Notes`; a null commit renders the version alone; the footer text never contains `undefined` or `unknown`.
  - Directory: colocated under frontend/src/ (CLAUDE.md's unit directory backend/tests/unit/ is the backend's)
  - Naming: {Module}.test.ts(x) beside the module
- Integration tests: none warranted: no endpoint, repository or model changes (Integration Tests ENABLED; the endpoint's commit field is TEST-09's, already covered by backend/tests/integration/test_version_integration.py).
  - Directory: backend/tests/integration/ (unused by this item)
- E2E tests: none warranted: no criterion needs navigation or interaction through the UI (E2E Tests ENABLED; see Criterion coverage).
  - Directory: e2e/tests/
  - File: none for this item (would be TEST-10_footer_build_commit.spec.ts)
- UAT scenarios: one scenario per criterion plus the unusable-commit edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | Unit | `renders the first 7 characters of the commit next to the version`, `returns the version and the commit the backend reports` | verifying it needs no navigation or interaction: it is a mount-time render of a fetched value, and the fetch-to-render wiring on the landing page is already exercised by TEST-08's E2E spec |
| 2 | While pending or on failure the footer shows the version alone, never `undefined` or an error | Unit | `renders only the app name while the version request is pending`, `renders only the app name when the version request fails`, `renders the version alone when the backend reports no usable commit`, `returns a null commit when the backend reports the unknown sentinel`, `returns a null commit when the response has no commit` | verifying it needs no navigation or interaction: it is the component's rendering of three request states, controlled by mocking the client |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version request is pending`, `renders only the app name when the version request fails` | the criterion asks for a component test, which is the unit tier itself |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the first 7 characters of the commit next to the version | covered at Unit, see Criterion coverage | Given the backend runs with BUILD_COMMIT 0123456789abcdef When I open the landing page Then the footer reads "Task Notes v0.1.0 (0123456)" |
| 2 | Pending or failed request shows the version alone, never `undefined` or an error | covered at Unit, see Criterion coverage | Given GET /api/version is blocked When I open the landing page Then the footer reads "Task Notes" and contains neither "undefined" nor an error |
| 3 | A component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend test suite When AppFooter.test.tsx runs Then it passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version
Prerequisites: Docker running; repository root checked out on the feature branch; ports 5183 and 8010 free.
1. From the repository root run `BUILD_COMMIT=0123456789abcdef docker compose up -d --build` → the containers start.
2. Open `http://localhost:8010/api/version` in a browser → the JSON reads `{"version":"0.1.0","commit":"0123456789ab"}`.
3. Open `http://localhost:5183/` and scroll to the footer → it reads `Task Notes v0.1.0 (0123456)`: exactly 7 commit characters in parentheses, right after the version.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: the stack from Criterion 1 is running.
1. Open `http://localhost:5183/`, open DevTools → Network, right-click the `version` request and choose "Block request URL", then reload → the footer reads `Task Notes` only: no version, no commit, no `undefined`, no error text.
2. Unblock the URL, set Network throttling to a custom profile with 10000 ms latency, reload and look at the footer before the request finishes → it reads `Task Notes` only, with no `undefined`; once the request completes it reads `Task Notes v0.1.0 (0123456)`.
3. Remove throttling. Run `docker compose up -d --build` without `BUILD_COMMIT` set (the backend then reports `"commit":"unknown"`), reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`: the version alone, with no parentheses and no `unknown` or `unknow`.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed test and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains the tests `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version request is pending` and `renders only the app name when the version request fails`.
