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

## Re-Plan Feedback
- Comment (tracker): every comment on the item is a mayker-dev "PR opened" note from an earlier run whose PR a sandbox reset removed → Addressed by: not acted on, because none carries feedback on the feature (0 actionable, per this run's `decisions.md`).
- Re-plan feedback (/deliver orchestrator, Section 6.2, run deliver-20261205T010327Z): "The File Manifest is not exact ... The missing one is `frontend/src/components/LandingPage.test.tsx` ... Fix it one of two ways ... Either way, correct the Testing Strategy sentence saying existing TEST-08 tests are updated only in `AppFooter.test.tsx`." → Addressed by: the consumer list was re-verified against the code (`grep getBackendVersion` over `frontend/src` and `e2e`): five files reference it, `version.ts` (definition), `version.test.ts`, `AppFooter.tsx`, `AppFooter.test.tsx` and `LandingPage.test.tsx` (mock at lines 12-15, `mockResolvedValue(BACKEND_VERSION)` at line 35, footer assertion at lines 56-64); no E2E spec or other module imports it. Chose the first option: keep the `{ version, commit }` client shape and add `[A] frontend/src/components/LandingPage.test.tsx` to Modified files and to `shared_risks.md`, its mock resolving `{ version: BACKEND_VERSION, commit: null }` so its footer assertion `Task Notes v9.9.9-backend` stays exactly as it is. Chosen over keeping `getBackendVersion()` a bare string plus a second exported function for the commit, because that would duplicate the one `GET /api/version` call or the response validation for a two-line test change. The Testing Strategy sentence now names both test files.
- Assumption (criterion 2, recorded instead of a question): the version and the commit arrive in the same `GET /api/version` response, so while that request is pending or after it fails there is no version to show either. The footer then renders exactly what TEST-08 renders today in those states (`Task Notes`, the app name alone), and never a commit, `undefined`, `null` or an error text. "The version alone" is read as "no commit segment": once a version is known and no usable commit is, the footer reads `Task Notes v{version}`.
- Assumption (unusable commit): a response whose `commit` is missing, not a string, empty, or the backend's default `unknown` (`DEFAULT_BUILD_COMMIT` in `backend/app/core/config.py`) shows the version alone, the same way TEST-08 hides an `unknown` version. A missing commit never makes the version request fail, so TEST-08's specs that fulfil `{"version": ...}` without a commit keep passing unchanged.
- Assumption (display format): `Task Notes v{version} ({first 7 characters of commit})`, e.g. `Task Notes v0.1.0 (a1b2c3d)`. The backend caps the commit at 12 characters (TEST-09); the frontend cuts it to 7.

## Plan Overview
Frontend-only change to two existing modules. The version API client (`frontend/src/api/version.ts`) returns the commit alongside the version from the one `GET /api/version` call, and `AppFooter.tsx` renders the first 7 characters of a usable commit in parentheses after the version. No backend, route, dependency or style change. Existing tests for both modules are extended, the landing page test's mock of the client is updated to the new resolved shape, and one new E2E spec and the UAT artifacts are added.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `getBackendVersion()` resolves to a `BackendVersion` object `{ version: string; commit: string | null }` instead of a bare string. Version validation is unchanged (missing, empty or non-string version still rejects with the existing messages). `commit` is the response's `commit` when it is a non-empty string other than `UNKNOWN_BACKEND_VERSION` ("unknown", the same sentinel the backend uses for both fields), otherwise `null`; a bad commit never rejects. Export the `BackendVersion` type. Rename nothing else, so `apiBaseUrl.ts` is untouched.
  - `frontend/src/components/AppFooter.tsx`: hold the resolved `BackendVersion | null` in state (null covers pending and failed, as today). Render `Task Notes`, then ` v{version}` when the version is known and not `unknown` (unchanged behaviour), then ` ({commit.slice(0, 7)})` only when the version segment renders and `commit` is non-null. A module constant `SHORT_COMMIT_LENGTH = 7` names the cut. The footer element, its `data-testid="app-footer"`, its `contentinfo` role and `footerStyle` stay as they are.
  - `frontend/src/components/LandingPage.test.tsx`: the only other consumer of `getBackendVersion()` (it mocks `../api/version`). Its `beforeEach` mock changes from `mockResolvedValue(BACKEND_VERSION)` to `mockResolvedValue({ version: BACKEND_VERSION, commit: null })`; no test is added, removed or renamed, and the `renders the footer with the backend version` assertion (`Task Notes v${BACKEND_VERSION}`) is unchanged. `LandingPage.tsx` itself is not touched.
- Routes: none.
- State management: local `useState` in `AppFooter`, as today; no context or store.
- Design reference notes: AI freestyle. The commit is plain text inside the existing footer, styled by the existing `footerStyle` (0.875rem, #5f5f5f); no new style values.

## Backend Plan
No backend changes required. `GET /api/version` already returns `commit` (TEST-09, `backend/app/routers/version.py`, `backend/app/schemas/version.py`).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, consumed through `API_BASE_URL` from `frontend/src/api/apiBaseUrl.ts`)
- Request: none
- Response (existing, unchanged): `{"version": "0.1.0", "commit": "a1b2c3d4e5f6"}`; `commit` is at most 12 characters and is `"unknown"` when the backend has no `BUILD_COMMIT`.
- Client return shape (new): `{ version: "0.1.0", commit: "a1b2c3d4e5f6" }`, or `commit: null` when the response's commit is missing, empty, non-string or `"unknown"`. Every caller and mock of `getBackendVersion()` (`AppFooter.tsx`, `AppFooter.test.tsx`, `LandingPage.test.tsx`, `version.test.ts`) moves to this shape in this item.

## Technology Selection
- Shortening the commit: chose `String.prototype.slice(0, 7)` (standard library) over any formatting helper or dependency, because a slice covers it fully.
- No net-new component, module or dependency otherwise: the change extends the existing `version.ts` client and `AppFooter.tsx` component, using React state and `fetch` the project already uses.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: browser specs for the short commit in the footer and the version-alone edge case, with `/api/version` fulfilled via `page.route`
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus the unknown-commit edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: `getBackendVersion()` resolves to `{ version, commit }`; export `BackendVersion`; commit normalised to null when unusable
- [A] frontend/src/api/version.test.ts: assert the new return shape and the null-commit cases
- [A] frontend/src/components/AppFooter.tsx: render ` ({first 7 chars of commit})` after the version when a usable commit is known
- [A] frontend/src/components/AppFooter.test.tsx: mock returns the new shape; add success, pending, failure and unknown-commit commit tests
- [A] frontend/src/components/LandingPage.test.tsx: `getBackendVersion` mock resolves `{ version: BACKEND_VERSION, commit: null }` instead of the bare string; footer assertion unchanged

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test infrastructure changes.

Concurrency note: TEST-10 touches none of BUG-04's paths (`frontend/src/components/NoteForm.tsx`, `frontend/src/components/NoteForm.test.tsx`, `e2e/tests/BUG-04_double_submit_note.spec.ts`, BUG-04's UAT files), and does not touch `frontend/src/components/LandingPage.tsx`, which the feature map's warning named for this pair. It does now modify `frontend/src/components/LandingPage.test.tsx` (one mock line in `beforeEach`), which BUG-04's dispatched file set does not include; should BUG-04's build reach into that test file for its submit wiring, the two edits are in different hunks (BUG-04 would touch the note-submit tests, lines 88-106, TEST-10 only line 35).

## Testing Strategy
- Unit tests: Vitest component and client tests, co-located per project standards.
  - `frontend/src/api/version.test.ts`: new return shape, commit passed through, commit null when missing, empty, non-string or `unknown`; existing rejection tests keep their behaviour.
  - `frontend/src/components/AppFooter.test.tsx`: success (short commit rendered), pending (no commit, no `undefined`), failure (no commit, no error text), unknown or missing commit (version alone).
  - Existing TEST-08 tests are updated only for the mock's new resolved shape, in two files: `frontend/src/components/AppFooter.test.tsx` and `frontend/src/components/LandingPage.test.tsx` (whose `beforeEach` mock resolves `{ version: BACKEND_VERSION, commit: null }`, keeping `renders the footer with the backend version` passing unchanged).
  - Directory and naming: co-located `*.test.ts(x)` beside the module (`.claude/project-standards.md` Layout); the backend `backend/tests/unit/` convention does not apply to frontend code.
- Integration tests: not warranted. No backend, repository or router code changes (`testing_standards.md` Section 6); TEST-09's integration tests already cover the `commit` field.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: the footer showing the short commit on the landing page, against a fulfilled `/api/version`, plus the unknown-commit edge case.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus the unknown-commit edge case.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | E2E | `shows the short build commit next to the version in the landing page footer`, `renders the first 7 characters of the backend commit next to the version` | — |
| 2 | While pending or on failure, the footer shows the version alone, never `undefined` or an error | Unit | `renders no commit while the version request is pending`, `renders no commit when the version request fails`, `renders the version alone when the backend reports an unknown commit`, `returns a null commit when the body carries no usable commit` | verifying it needs no navigation or interaction: it is the component's render for a pending or rejected promise, which a component test controls exactly and a browser cannot hold pending deterministically |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the backend commit next to the version`, `renders no commit while the version request is pending`, `renders no commit when the version request fails` | verifying it needs no navigation or interaction: the criterion is the existence and passing of the component tests themselves |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the 7-char commit next to the version | `page.route('**/api/version')` fulfils `{"version": "9.9.9-backend", "commit": "a1b2c3d4e5f6"}`; goto `/`; expect `app-footer` to have text `Task Notes v9.9.9-backend (a1b2c3d)`. Edge spec: commit `unknown` → text `Task Notes v9.9.9-backend` | Given the backend reports commit a1b2c3d4e5f6, When I open the landing page, Then the footer reads Task Notes v{version} (a1b2c3d) |
| 2 | Version alone while pending or on failure | covered at Unit, see Criterion coverage | Given the version endpoint is unreachable, When I open the landing page, Then the footer reads Task Notes with no commit, undefined or error |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When AppFooter.test.tsx runs, Then it passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: the stack is started with `BUILD_COMMIT=a1b2c3d4e5f6789 docker compose up -d --build` from the repository root; the backend version is the `version` in `backend/pyproject.toml` (call it {version}).
1. Open `http://localhost:8010/api/version` in the browser → the JSON reads `"commit": "a1b2c3d4e5f6"` (12 characters) and the backend's `"version"`.
2. Navigate to the landing page at `http://localhost:5183/` → the page shows the `Task Notes` title and the note form.
3. Scroll to the footer at the bottom of the page → it reads `Task Notes v{version} (a1b2c3d)`: exactly 7 commit characters, in parentheses, after the version.

### Criterion 2: While the request is pending or fails, the footer shows the version alone
Prerequisites: the stack from Criterion 1 is running.
1. Stop the backend only: `docker compose stop backend` → the frontend at `http://localhost:5183/` stays reachable.
2. Reload `http://localhost:5183/` → the footer reads `Task Notes` with no commit, no `undefined`, no `null` and no error text.
3. Restart without a commit: `docker compose up -d backend` with `BUILD_COMMIT` unset in the shell, then reload `http://localhost:5183/` → the footer reads `Task Notes v{version}` with no parentheses and no `unknown`.
The pending state cannot be held still in a browser by hand; its observable check is the component test in Criterion 3 (`renders no commit while the version request is pending`).

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/components/LandingPage.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read the test names in the output → they include `renders the first 7 characters of the backend commit next to the version`, `renders no commit while the version request is pending` and `renders no commit when the version request fails`.
