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

## Plan Overview
Frontend only. Plan base: 1387a41d (main, holding TEST-08 #1206 and TEST-09 #1205). Tracker comments: 0 human, so the description's criteria are authoritative.

What exists on main (read, not assumed):
- `backend/app/schemas/version.py`: `VersionResponse { version: str, commit: str }`. `backend/app/services/version_service.py` cuts the commit to its first 12 characters; `backend/app/core/config.py` defaults it to `"unknown"` when `BUILD_COMMIT` is unset or blank. `docker-compose.yml` passes `BUILD_COMMIT: ${BUILD_COMMIT:-}` to the backend, so a local stack without it serves `"unknown"`.
- `frontend/src/api/version.ts`: `fetchBackendVersion(): Promise<string | null>`, which ignores `commit`, returns null for a missing, empty, non-string or `"unknown"` version, and throws on a non-OK response.
- `frontend/src/components/AppFooter.tsx`: renders `Task Notes` and, once the version resolves, `<span data-testid="app-footer-version"> v{version}</span>`. Pending and failure render `Task Notes` alone.

The change:
1. `version.ts`: `fetchBackendVersion()` returns `{ version: string; commit: string | null } | null` from the one request it already makes. The version rules are unchanged (null result for an unusable version). `commit` is the served string, or null when it is missing, empty, not a string or the `"unknown"` sentinel. The client does not trim; it returns what the backend serves (up to 12 characters).
2. `AppFooter.tsx`: keeps the result in state and, when `commit` is not null, renders `<span data-testid="app-footer-commit"> ({commit.slice(0, 7)})</span>` directly after the version span. The 7 lives in one named constant in the component (`SHORT_COMMIT_LENGTH`), because it is a display rule; the backend's 12 stays the backend's.
3. `LandingPage.test.tsx` mocks `fetchBackendVersion` with a string today; it is updated to the new object shape, otherwise the footer it renders reads `.version` off a string. `LandingPage.tsx` itself is not touched.

Rendered footer, success: `Task Notes v0.1.0 (0123456)`. Everything else: `Task Notes v0.1.0` or `Task Notes`, exactly as TEST-08 renders today.

### Decisions and assumptions
- **D1, criterion 2 versus one request.** The version and the commit arrive in the same `GET /api/version` response, so while that request is pending or after it fails there is no version to show either. Criterion 2 is read as: no commit part, no `undefined`, no error text, and the footer stays in TEST-08's existing state (`Task Notes`). A second request just for the commit was rejected: it would double the calls for no user-visible gain, and the version still could not show before its own request resolves.
- **D2, the `"unknown"` commit sentinel (not named by criterion 2).** When the backend serves `commit: "unknown"` (`BUILD_COMMIT` unset, the default in local and CI stacks), the footer shows the version alone: `Task Notes v0.1.0`, no parentheses, never `(unknown)` or `(unknow)`. The same applies to a missing, empty or non-string `commit`. Decided in the client, mirroring how TEST-08 already turns the `"unknown"` version into null, so the component only ever sees a usable commit or null.
- **D3, commit without a version.** When the version is unusable (null result today), the commit is not shown either: criterion 1 places it next to the version, and the footer stays `Task Notes` as TEST-08 specifies.
- **D4, trimming.** The frontend shows `commit.slice(0, 7)`. A served commit shorter than 7 characters is shown as served; no padding, no rejection.
- **D5, separator.** The commit renders in parentheses after the version (`v0.1.0 (0123456)`), in its own `data-testid="app-footer-commit"` span, so tests locate it without parsing text. Design Reference is NONE; this is a freestyle choice.
- **D6, concurrency with BUG-04.** No entry in this manifest is `frontend/src/components/NoteForm.tsx`, `NoteForm.test.tsx`, `e2e/tests/BUG-04_double_submit_note.spec.ts` or any BUG-04 UAT file, and `LandingPage.tsx` is not edited. `LandingPage.test.tsx` is edited (its version mock only); BUG-04's stated manifest does not list it.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: return type becomes `BackendVersion | null`, with exported `type BackendVersion = { version: string; commit: string | null }`; a second module constant `UNKNOWN_COMMIT = "unknown"` beside `UNKNOWN_VERSION`; the commit is normalized to null by the same rule as the version (non-string, empty, sentinel). The existing JSDoc is updated to say what is returned.
  - `frontend/src/components/AppFooter.tsx`: state becomes `BackendVersion | null`; render the version span when the state is not null (unchanged text `" v{version}"`), and the commit span `" ({first 7})"` after it when `commit` is not null. Pending and `.catch` paths unchanged (state null).
  - `frontend/src/components/LandingPage.test.tsx`: the `fetchBackendVersion` mock resolves `{ version: BACKEND_VERSION, commit: null }`; no assertion changes.
- Routes: none.
- State management: local `useState` in `AppFooter`, as today.
- Design reference notes: AI freestyle. The commit span inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`); no new style.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Internal, unchanged on the backend (TEST-09). Consumed as:
- Method: GET
- URL: `/api/version` (base `VITE_API_BASE_URL`, default `http://localhost:8010`)
- Request: none
- Response: `{ "version": "0.1.0", "commit": "0123456789ab" }`; `commit` is `"unknown"` when `BUILD_COMMIT` is unset.

Frontend client contract after this change:
- `fetchBackendVersion(): Promise<BackendVersion | null>`
- `{ version: "0.1.0", commit: "0123456789ab" }` for the response above; `{ version: "0.1.0", commit: null }` for `commit: "unknown"`, missing, empty or non-string; `null` for an unusable version; throws on a non-OK response.

## Technology Selection
- Commit trimming: chose `String.prototype.slice(0, 7)` (standard library) over any formatting helper or dependency; nothing else is needed.
- No net-new component, module or dependency: the change extends the existing `version.ts` client and `AppFooter` component.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: browser specs for the short commit next to the version and the version-alone edge case
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus the unknown-commit edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }`, commit normalized to null for the sentinel, missing, empty or non-string
- [A] frontend/src/api/version.test.ts: update existing expectations to the object shape; add commit cases
- [A] frontend/src/components/AppFooter.tsx: render the first 7 characters of the commit next to the version
- [A] frontend/src/components/AppFooter.test.tsx: success, pending, failure and unknown-commit paths for the commit
- [A] frontend/src/components/LandingPage.test.tsx: version mock resolves the new object shape

No dependency changes, so no lockfile entry. No change to project structure, run configuration, dependencies or test infrastructure, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit.

## Testing Strategy
- Unit tests: `version.ts` client (stubbed `fetch`) and `AppFooter` component (mocked client), Vitest.
  - Directory: beside the module, `frontend/src/api/` and `frontend/src/components/` (project-standards Layout)
  - Naming: `{Module}.test.ts(x)`
  - Existing `version.test.ts` cases change their expected value from a string to `{ version, commit }` and keep their titles; the unknown-version, missing-version and non-string-version cases still expect `null`.
- Integration tests: none warranted. No repository, model, migration or endpoint changes; TEST-09 already covers the endpoint.
  - Directory: backend/tests/integration/ (unused by this item)
- E2E tests: the commit visible in the real browser against a fulfilled `/api/version` route (the stack's `BUILD_COMMIT` is unset by default, so a real backend serves `"unknown"`), and the unknown-commit edge case. TEST-04 and TEST-08 specs keep passing unchanged: they use `toContainText` on the version, and TEST-08's failure spec still sees `Task Notes` exactly.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus the unknown-commit edge case.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | E2E | `shows the short build commit next to the version in the footer`, `renders the first 7 characters of the commit next to the version`, `returns the version and the commit the backend reports` | — |
| 2 | While pending or on failure the footer shows the version alone, never `undefined` or an error | Unit | `renders no commit while the version request is pending`, `renders no commit when the version request fails`, `renders the version alone when the backend reports the unknown commit`, `returns a null commit when the backend reports the unknown commit sentinel`, `returns a null commit when the commit is missing, empty or not a string` | verifying it needs no navigation or interaction: the pending state is only deterministic with a controlled promise, which the component test holds; the browser edge spec `shows the version alone when the backend reports the unknown commit` adds the sentinel case on top |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the commit next to the version`, `renders no commit while the version request is pending`, `renders no commit when the version request fails` | the criterion itself asks for a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Short commit next to the version | `page.route("**/api/version")` fulfils `{"version":"0.1.0","commit":"0123456789ab"}`; `goto("/")`; `app-footer` has text `Task Notes v0.1.0 (0123456)` and `app-footer-commit` has text ` (0123456)` | Given the backend runs with BUILD_COMMIT set to a 40-character sha, When I open the landing page, Then the footer reads "Task Notes v{version} ({first 7 of the sha})" |
| 2 | Version alone while pending or on failure | covered at Unit, see Criterion coverage; the edge spec fulfils `commit: "unknown"` and asserts `Task Notes v0.1.0` exactly with no `app-footer-commit` | Given the backend is stopped, When I open the landing page, Then the footer reads "Task Notes" with no "undefined" and no error text |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend tests, When I run AppFooter.test.tsx, Then the run passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: the stack is down (`docker compose down` from the repo root). The backend version in `backend/pyproject.toml` is `0.1.0`.
1. From the repo root run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build` → the backend, frontend and database containers report running.
2. Open `http://localhost:8010/api/version` in the browser → the JSON reads `{"version":"0.1.0","commit":"0123456789ab"}`.
3. Open `http://localhost:5183/` → the footer at the bottom of the landing page reads `Task Notes v0.1.0 (0123456)`: seven characters of the commit, in parentheses, directly after the version.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: the stack from Criterion 1 is running.
1. Run `docker compose stop backend`, then reload `http://localhost:5183/` → the footer reads exactly `Task Notes`: no version, no parentheses, no `undefined`, no `null`, no error text. (The version and the commit come from the same request, so with it failed there is no version to show; this is plan decision D1.)
2. Run `docker compose start backend` and wait until `http://localhost:8010/api/version` answers, then reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0 (0123456)` again.
3. Run `docker compose down`, then `docker compose up -d` with no `BUILD_COMMIT` set, and open `http://localhost:5183/` → `http://localhost:8010/api/version` reports `"commit":"unknown"` and the footer reads exactly `Task Notes v0.1.0`, with no `(unknown)` (plan decision D2).
4. The pending state lasts milliseconds in a browser and cannot be held by hand; read the component test instead: run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes, including `renders no commit while the version request is pending`.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. Open `frontend/src/components/AppFooter.test.tsx` → it contains the tests `renders the first 7 characters of the commit next to the version`, `renders no commit while the version request is pending` and `renders no commit when the version request fails`.
2. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the summary line reports no failed or errored test and the command exits 0.

## Scope changes

- 2026-12-05 Criterion 2 is read as "no commit part, no undefined, no error text" while GET /api/version is pending or failed: frontend/src/components/AppFooter.tsx keeps TEST-08's state (Task Notes) and shows the version alone only when the commit is unusable (frontend/src/api/version.ts returns commit null). Reason: the version and the commit come from the same request, so no version exists to show in those states, and a second request or a second version source is outside the criteria.
