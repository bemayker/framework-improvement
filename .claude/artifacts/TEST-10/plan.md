# Implementation Plan, TEST-10: Footer shows the build commit

## Feature
> A small frontend feature (wave 2). It needs TEST-08's footer and TEST-09's endpoint, so it cannot start until both are done.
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
Tracker comments read: 73 (three pages, newest first, none with threaded replies). Every one is a mayker-dev bot run comment announcing an earlier, since-reset PR for this item; none is a stakeholder correction or amendment to the scope or the acceptance criteria, so none is kept as a `Comment (tracker)` line and none overrides the description.
- Assumption (criterion 2, ambiguous): version and commit arrive in the same `GET /api/version` response, so while that request is pending or after it fails there is no version to show alone. The footer then keeps TEST-08's state and reads exactly `Task Notes`, never `undefined`, `null`, `unknown` or an error. "The version alone" (`Task Notes v{version}`) is what the footer shows when the response succeeds but its `commit` is missing, not a string, blank, or the backend's `unknown` sentinel (TEST-09's default when `BUILD_COMMIT` is unset). This is the same reading every earlier bot comment recorded, and nobody objected to it on the ticket.
- Assumption (format): the commit is rendered in parentheses after the version, `Task Notes v0.1.0 (4c93530)`, in its own `<span data-testid="app-footer-commit">` so a test can read it alone. The backend already cuts `BUILD_COMMIT` to 12 characters; the footer cuts it to the first 7.

## Plan Overview
Frontend only. The version client (`frontend/src/api/version.ts`) is widened to return both fields of the one `GET /api/version` response, and `AppFooter` appends the first 7 characters of a usable commit. No backend change (TEST-09 already serves `commit`), no new dependency, no new component.

Concurrent-item note (BUG-04, double-submit of a note): this plan does **not** touch `frontend/src/components/LandingPage.tsx`, `frontend/src/components/NoteForm.tsx`, `frontend/src/api/notes.ts` or `frontend/src/api/baseUrl.ts`. It **does** touch `frontend/src/components/LandingPage.test.tsx`, unavoidably and narrowly: that file mocks `../api/version` with `fetchBackendVersion` resolving the string `"4.5.6"`, and once the client returns an object the existing footer assertion there would read `Task Notes vundefined`. The change is limited to the mocked return value (line 34, `mockResolvedValue({ version: BACKEND_VERSION, commit: null })`) and, if the type needs it, the `BACKEND_VERSION` constant block (lines 12 to 17); no test is added, renamed or removed there, so a BUG-04 hunk elsewhere in the file merges cleanly.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `VersionResponse` gains `commit: string`. New exported type `BackendVersion = { version: string; commit: string | null }`. `fetchBackendVersion()` keeps its name and every existing null case (network error, timeout, non-OK, unparsable body, missing/blank/`unknown` version → `null`) and now resolves to `BackendVersion | null`. `commit` is the trimmed string, or `null` when it is absent, not a string, blank, or `unknown` (a new `UNKNOWN_COMMIT` constant beside `UNKNOWN_VERSION`). A bad commit never turns a good version into `null`.
  - `frontend/src/components/AppFooter.tsx`: state becomes `BackendVersion | null`. Render `Task Notes` when null; otherwise `Task Notes v{version}`, followed by ` (` + `<span data-testid="app-footer-commit">{commit.slice(0, 7)}</span>` + `)` only when `commit` is non-null. A `SHORT_COMMIT_LENGTH = 7` constant names the cut. Existing `data-testid="app-footer"`, the `<footer>` landmark and `footerStyle` are unchanged.
- Routes: none.
- State management: local `useState` in `AppFooter`, as today.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Consumed, unchanged from TEST-09 (no change to the backend):
- Method: GET
- URL: /api/version
- Request: none
- Response: `{"version": "0.1.0", "commit": "4c9353034c00"}`; `commit` is `"unknown"` when the image was built without `BUILD_COMMIT`.

Frontend client contract (`fetchBackendVersion`): resolves to `{ version: "0.1.0", commit: "4c9353034c00" }`, `{ version: "0.1.0", commit: null }` when the commit is unusable, or `null` when the version cannot be resolved. It never rejects.

## Technology Selection
- Commit shortening: chose `String.prototype.slice(0, 7)` over any helper or dependency; the standard library covers it.
- Response handling: chose the existing `fetch` client in `frontend/src/api/version.ts` (TEST-08) over a second request or a new client module; the commit arrives in the same response as the version.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an `unknown` commit edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }`, normalising an unusable commit to null
- [A] frontend/src/api/version.test.ts: update existing assertions to the object shape; add commit cases
- [A] frontend/src/components/AppFooter.tsx: append the first 7 characters of a usable commit after the version
- [A] frontend/src/components/AppFooter.test.tsx: success, pending and failure paths with the commit
- [A] frontend/src/components/LandingPage.test.tsx: mocked `fetchBackendVersion` return value only, to the object shape

No dependency is added or changed, so no lockfile changes. `README.md` and `docs/DEVELOPMENT.md` need no edit: the feature changes no project structure, run configuration, dependency or test infrastructure (`BUILD_COMMIT` is already documented by TEST-09).

## Testing Strategy
- Unit tests (Vitest, React Testing Library, `fetchBackendVersion` mocked in the component tests and `fetch` stubbed in the client tests): the footer's three render states and the client's commit normalisation.
  - Directory: co-located with the source under `frontend/src/` (the project's existing frontend convention, as TEST-08's tests)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: not warranted; no repository, model, migration or endpoint changes (`testing_standards.md` Section 6). TEST-09's integration tests already cover the `commit` field of `GET /api/version`.
- E2E tests: not warranted for any criterion; none needs navigation or interaction through the UI (per-criterion answers in the table). No new spec. Existing specs stay valid: `TEST-04_page_footer.spec.ts` uses `toContainText`, and `TEST-08_footer_app_version.spec.ts`'s exact `Task Notes v{version}` assertion holds on the default and CI stacks, which build without `BUILD_COMMIT` and therefore report `unknown` (version alone). Recorded as a known effect: a stack built with `BUILD_COMMIT` set would fail that one TEST-08 assertion; widening it is out of this item's scope.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one per criterion plus the `unknown` commit edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | Unit | `shows the first 7 characters of the build commit next to the version`, `returns the commit the backend reported` | Verifying it needs no navigation or interaction: it is a render of the fetched value on mount, which a component test asserts exactly against a mocked response |
| 2 | While pending or on failure, the footer shows the version alone, never `undefined` or an error | Unit | `reads exactly Task Notes while the version is loading`, `reads exactly Task Notes when the version cannot be resolved`, `shows the version alone when the commit is unknown or missing`, `returns a null commit for a missing, blank or unknown commit` | Verifying it needs no navigation or interaction: the pending, failure and unusable-commit states are produced by mocking the client, which a browser can only reach by intercepting the request |
| 3 | A component test covers the success, pending and failure paths | Unit | `shows the first 7 characters of the build commit next to the version`, `reads exactly Task Notes while the version is loading`, `reads exactly Task Notes when the version cannot be resolved` | The criterion asks for a component test itself; the tier is the criterion |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the first 7 characters of the commit next to the version | covered at Unit, see Criterion coverage | Given the backend was built with BUILD_COMMIT 4c9353034c00befc2248253cd0a797b6b10e7dbb When I open the landing page Then the footer reads "Task Notes v0.1.0 (4c93530)" |
| 2 | Pending or failed request shows no commit, never undefined or an error | covered at Unit, see Criterion coverage | Given the backend is stopped When I open the landing page Then the footer reads exactly "Task Notes"; Given the backend reports commit "unknown" When I open the landing page Then the footer reads "Task Notes v0.1.0" |
| 3 | A component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend dependencies are installed When I run the AppFooter component tests Then the run passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version
Prerequisites: Docker running, repository root as the working directory, `backend/pyproject.toml` at `version = "0.1.0"` (use the current value below if it was bumped).
1. Run `BUILD_COMMIT=4c9353034c00befc2248253cd0a797b6b10e7dbb docker compose build backend`, then `docker compose up -d` → the `db`, `backend` (port 8010) and `frontend` (port 5183) containers are running.
2. Open `http://localhost:8010/api/version` in a browser tab → the body reads `{"version":"0.1.0","commit":"4c9353034c00"}`.
3. Open `http://localhost:5183/` in another tab and read the footer at the bottom of the landing page → it reads `Task Notes v0.1.0 (4c93530)`: the version, a space, then exactly seven characters in parentheses.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: the stack from Criterion 1 is running.
1. Run `docker compose stop backend`, then reload `http://localhost:5183/` → the page loads and the footer reads exactly `Task Notes`, with no `v`, no parentheses, no `undefined`, no `null` and no error text.
2. Run `docker compose build backend` (no `BUILD_COMMIT` exported), then `docker compose up -d backend`, and open `http://localhost:8010/api/version` → the body reads `{"version":"0.1.0","commit":"unknown"}`.
3. Reload `http://localhost:5183/` → the footer reads exactly `Task Notes v0.1.0`, with no parentheses and no `unknown`. The stack is left in its default state.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. From the repository root, run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains the tests `shows the first 7 characters of the build commit next to the version`, `reads exactly Task Notes while the version is loading` and `reads exactly Task Notes when the version cannot be resolved`.
