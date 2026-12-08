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
Frontend-only change to the footer TEST-08 built (`frontend/src/components/AppFooter.tsx`) and its client (`frontend/src/api/version.ts`). The version and the commit both arrive on the one `GET /api/version` response TEST-09 extended (`{"version": "0.1.0", "commit": "0123456789ab"}`, the commit already cut to at most 12 characters by the backend, or the sentinel `unknown` when `BUILD_COMMIT` is unset or blank). No second request is made.

- The client `getBackendVersion()` returns `{ version, commit }` instead of a bare string. `version` keeps every TEST-08 rejection rule unchanged. `commit` is the trimmed string when it is a non-empty string other than the backend's `unknown` sentinel, otherwise `null`: a missing or unusable commit never rejects the call, because the version must still show (criterion 2).
- The footer renders `Task Notes v0.1.0 (0123456)` when a commit is present, cutting it to its first 7 characters with `slice(0, 7)` (criterion 1), and `Task Notes v0.1.0` when the commit is `null`.

Assumptions (made per `user_story_alignment.md` Section 4, recorded here rather than blocking):
- A1. Criterion 2's "pending" and "fails" are read as the commit's own states. The version and the commit share one request, so there is no state where the version is known and the commit request is still pending or failed separately. The footer therefore keeps TEST-08's established states for the whole request: pending renders `Task Notes` (no version, no commit, no placeholder), a failed request renders `Task Notes · version unavailable` (TEST-08's accepted wording, not an error message), and neither ever shows a commit, `undefined` or `null`. A successful response whose `commit` is missing, not a string, blank or `unknown` renders the version alone. Changing TEST-08's pending or failure wording is outside this item's scope.
- A2. The backend's `unknown` sentinel is treated as "no commit", so a local or CI stack without `BUILD_COMMIT` shows the version alone rather than `(unknown)`.
- A3. Display format: the short commit in parentheses after the version, separated by one space: `Task Notes v{version} ({first 7 chars of commit})`.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: export a `BackendVersion` type `{ version: string; commit: string | null }`; `getBackendVersion()` returns it. Version validation and rejections unchanged; commit normalized to `null` when absent, not a string, blank after trim, or equal to `unknown`.
  - `frontend/src/components/AppFooter.tsx`: the `ready` state carries `{ version, commit }`; `footerText` appends ` ({commit.slice(0, 7)})` only when `commit` is non-null. Loading and unavailable branches unchanged. A named constant `SHORT_COMMIT_LENGTH = 7`.
  - Tests beside them: `frontend/src/api/version.test.ts`, `frontend/src/components/AppFooter.test.tsx`, and the mock value in `frontend/src/components/LandingPage.test.tsx` (it mocks `getBackendVersion` with a bare string, which no longer matches the client's return type).
- Routes: none (landing page `/` only, unchanged).
- State management: local `useState` in `AppFooter`, as today; no new state library.
- Design reference notes: AI freestyle (Design Reference mode NONE). Keep TEST-08's footer style unchanged (`fontSize 0.875rem`, `color #5f5f5f`, `marginTop 1.5rem`); the commit is plain text in the same element, no new styling.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Consumed as is, defined by TEST-05 and TEST-09 (no change here):
- Method: GET
- URL: `/api/version`
- Request: none
- Response: 200, `{"version": "0.1.0", "commit": "0123456789ab"}`; `commit` is at most 12 characters, or `"unknown"` when `BUILD_COMMIT` is unset or blank.

Frontend client contract after this item:
- `getBackendVersion(): Promise<BackendVersion>` where `BackendVersion = { version: string; commit: string | null }`.
- Rejects exactly as before (network error, non-OK status, no non-empty string `version`, `version` equal to `unknown`). Never rejects for the commit.

## Technology Selection
- Short commit: chose the standard library `String.prototype.slice(0, 7)` over any helper or dependency, because one call covers it.
- No net-new component, module or dependency is introduced: the change extends the existing `version.ts` client and `AppFooter` component and the existing Vitest and Testing Library setup.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per acceptance criterion plus an edge case (unknown commit shows the version alone)
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }`; normalize commit to `null` when missing, non-string, blank or `unknown`
- [A] frontend/src/api/version.test.ts: update existing assertions to the object return; add commit cases
- [A] frontend/src/components/AppFooter.tsx: render the first 7 characters of the commit after the version when present
- [A] frontend/src/components/AppFooter.test.tsx: success, pending, failure and no-commit paths for the commit
- [A] frontend/src/components/LandingPage.test.tsx: mock `getBackendVersion` with the new object shape (`{ version: "9.9.9", commit: null }`), keeping its footer assertion green
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: the exact-text footer assertion builds its expected text from the response's `version` and `commit` with the same rule, so it stays green when `BUILD_COMMIT` is set

No dependency is added or changed, so no lockfile changes. No project structure, run configuration, dependency or test-infrastructure change, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit.

## Testing Strategy
- Unit tests: Vitest component and client tests (frontend has no separate unit/integration split; CLAUDE.md's unit and integration directories are backend-only).
  - Directory: beside the module, `frontend/src/components/` and `frontend/src/api/` (project-standards.md Layout)
  - Naming: `{Module}.test.tsx` / `{module}.test.ts`
  - `version.test.ts`: object return with commit; `null` commit for missing, non-string, blank and `unknown`; existing rejection tests kept, adapted to the object.
  - `AppFooter.test.tsx`: success with a 12-character commit shows its first 7; pending shows no commit; request failure shows no commit and no `undefined`/`null`; a `null` commit shows the version alone. Existing TEST-08 tests updated to resolve `{ version, commit: null }`.
- Integration tests: not warranted: no repository, model, migration or endpoint changes (the backend contract is TEST-09's and already covered there).
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: no new spec: every criterion is covered at the component tier (table below). The existing `e2e/tests/TEST-08_footer_app_version.spec.ts` exact-text assertion is updated so it holds whether or not the backend reports a commit.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts (modified)
- UAT scenarios: one per criterion plus the unknown-commit edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | Unit | `shows the first 7 characters of the build commit next to the version`, `returns the version and the commit the backend sent` | Verifying it needs no navigation or interaction: it is the footer's rendering of a resolved client value plus the client's parsing of the response, both checkable with a mocked fetch/client |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error | Unit | `shows no commit while the version request is pending`, `shows no commit and no undefined when the version request fails`, `shows the version alone when the backend reports no usable commit`, `returns a null commit when the commit is missing, blank, not a string or unknown` | Verifying it needs no navigation or interaction: each state is a mocked client outcome rendered by the component |
| 3 | A component test covers the success, pending and failure paths | Unit | `shows the first 7 characters of the build commit next to the version`, `shows no commit while the version request is pending`, `shows no commit and no undefined when the version request fails` | The criterion itself names the component test tier |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the first 7 characters of the commit next to the version | covered at Unit, see Criterion coverage | Given the backend runs with BUILD_COMMIT 0123456789abcdef0123456789abcdef01234567 When I open the landing page Then the footer reads "Task Notes v0.1.0 (0123456)" |
| 2 | Pending or failed request shows no commit, never undefined or an error | covered at Unit, see Criterion coverage | Given the version request is blocked When I open the landing page Then the footer reads "Task Notes · version unavailable" and contains neither "undefined" nor a commit |
| 3 | Component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend test suite When AppFooter.test.tsx runs Then it passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: the stack runs via Docker Compose from the repo root; frontend at http://localhost:5183, backend at http://localhost:8010.
1. In a terminal at the repo root run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → the body is `{"version":"0.1.0","commit":"0123456789ab"}` (note the version value it reports).
3. Open http://localhost:5183/ in a browser → the landing page with the "Task Notes" heading loads.
4. Read the footer at the bottom of the page → it reads exactly `Task Notes v0.1.0 (0123456)`: the version from step 2 followed by the first 7 characters of the commit in parentheses.
5. Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then reload the page → the footer reads `Task Notes v0.1.0 (abc1234)`.

### Criterion 2: While the request is pending or when it fails, the footer shows no commit, never `undefined` or an error
Prerequisites: the stack from Criterion 1 runs with `BUILD_COMMIT=abc1234`; browser DevTools open on http://localhost:5183/.
1. In DevTools → Network, set throttling to "Slow 3G" and reload → while the `api/version` request is pending the footer reads `Task Notes` (no version, no commit, no `undefined`).
2. Wait for the request to finish, then set throttling back to "No throttling" → the footer reads `Task Notes v0.1.0 (abc1234)`.
3. In DevTools → Network, right-click the `api/version` request, choose "Block request URL", and reload → the footer reads `Task Notes · version unavailable`, with no commit and no `undefined` or `null`.
4. Remove the block. Run `BUILD_COMMIT= docker compose up -d backend` and reload → `curl -s http://localhost:8010/api/version` reports `"commit":"unknown"` and the footer reads `Task Notes v0.1.0` with nothing after the version.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repo root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Read the test names in the output → they include `shows the first 7 characters of the build commit next to the version`, `shows no commit while the version request is pending` and `shows no commit and no undefined when the version request fails`.
