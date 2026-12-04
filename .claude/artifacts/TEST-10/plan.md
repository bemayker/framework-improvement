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
<!--
  First plan. The tracker item carries 25 comments; every one is a framework PR
  notice from an earlier run, none is from a human, so none changes scope.
-->
- Comment (tracker): 25 automated framework PR notices from earlier runs (no human comment) → Addressed by: not acted on, because none states a requirement, correction or amendment to the feature text.
- Merged since the last plan: n/a (fresh plan, no earlier TEST-10 plan exists; dependencies TEST-08 and TEST-09 are merged on main at cb19fbc3 and the plan is written against that code).

## Plan Overview
Frontend-only change to the TEST-08 footer. `GET /api/version` already returns `commit` (TEST-09: `BUILD_COMMIT`, capped at 12 characters, `"unknown"` when unset). The version client `frontend/src/api/version.ts` is widened to return both fields from its single request, and `AppFooter.tsx` renders the first 7 characters of the commit after the version. No backend, no new endpoint, no new dependency.

Assumptions, recorded rather than blocking (`user_story_alignment.md` Section 4):

1. **"The version alone" in criterion 2.** Version and commit arrive in the same response, so while that request is pending or after it fails there is no version either. In those two states the footer keeps TEST-08's existing behaviour, `Task Notes` with no version and no commit. The case where the footer shows the version without a commit is a successful response whose `commit` is not usable: `"unknown"` (the TEST-09 default), missing, empty or not a string. That renders `Task Notes v{version}`, never `undefined`, `unknown` or an empty pair of brackets.
2. **Display format.** The commit renders as ` ({7 chars})` directly after the version: `Task Notes v0.1.0 (1b2117a)`. It is wrapped in a `<span data-testid="app-footer-commit">` so tests locate it by test id.
3. **Shortening happens in the client, not the backend.** The backend's 12-character cap stays (TEST-09's contract, other consumers may rely on it); the client takes `commit.slice(0, 7)`.
4. **No commit-format validation.** The client does not check that the commit is hex: the criteria do not ask for it (no gold plating, `user_story_alignment.md` Section 3).

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `fetchBackendVersion()` keeps its name and its one `fetch` of `/api/version`, but resolves to `BackendVersion = { version: string; commit: string | null }` instead of a bare string. Version validation is unchanged (non-OK status, missing, empty or `"unknown"` version still throw). `commit` is `body.commit.slice(0, 7)` when it is a non-empty string other than `"unknown"`, otherwise `null`; an unusable commit never throws, because the version is still worth showing. Add `UNKNOWN_COMMIT = "unknown"` and `COMMIT_DISPLAY_LENGTH = 7` constants beside the existing `UNKNOWN_VERSION`, and `commit?: unknown` on `VersionResponse`.
  - `frontend/src/components/AppFooter.tsx`: the `resolved` state carries `{ version, commit }`; render `{APP_NAME}`, then ` v{version}` when resolved, then `<span data-testid="app-footer-commit"> ({commit})</span>` only when resolved and `commit !== null`. `loading` and `unavailable` render exactly as today. `data-version-state` values are unchanged.
  - `frontend/src/components/LandingPage.test.tsx`: its `fetchBackendVersion` mock resolves to `{ version: BACKEND_VERSION, commit: null }` instead of the string (line 34). This is the only change to this file, forced by the client's new return type; no assertion changes.
- Routes: none.
- State management: local `useState` in `AppFooter`, as TEST-08 built it; the discriminated union's `resolved` variant gains `commit: string | null`.
- Design reference notes: AI freestyle. The commit span introduces no new style values: it inherits the footer's existing `fontSize 0.875rem, color #5f5f5f` from `footerStyle`.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Consumed as-is from TEST-09; nothing changes on the backend.
- Method: GET
- URL: /api/version
- Request: none
- Response: `{"version": "0.1.0", "commit": "1b2117a2a35e"}` (commit at most 12 characters; `"unknown"` when `BUILD_COMMIT` is unset or blank)
- Frontend client return: `{ version: "0.1.0", commit: "1b2117a" }`, or `{ version: "0.1.0", commit: null }` when the response's commit is unusable; rejects when the version is unusable or the request fails.

## Technology Selection
- Commit shortening: chose `String.prototype.slice(0, 7)` (standard library) over any formatting helper or dependency, because one call covers it.
- No net-new component, module or dependency: the change widens the existing `version.ts` client and `AppFooter.tsx` component; the only new files are tests and UAT artifacts.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: Playwright spec for criterion 1 against the real backend, plus the stubbed 12-character and `unknown` commit cases
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus the unknown-commit edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }`, commit shortened to 7 characters or `null` when unusable
- [A] frontend/src/api/version.test.ts: update the success test to the new return shape; add commit tests (7-character shortening, `unknown`, missing, non-string)
- [A] frontend/src/components/AppFooter.tsx: render the commit span after the version when resolved with a commit
- [A] frontend/src/components/AppFooter.test.tsx: mocks resolve to the new shape; add commit success, version-alone and no-commit-while-pending/failure assertions
- [A] frontend/src/components/LandingPage.test.tsx: `fetchBackendVersion` mock resolves to `{ version: BACKEND_VERSION, commit: null }` (one line in `beforeEach`)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: the resolved-version test asserts the exact text `Task Notes v{version}`, which breaks once a real commit is appended; derive the expected text from the response's `version` and `commit` (version alone when commit is `unknown`)

No lockfile changes: no dependency is added or changed. No `README.md` or `docs/DEVELOPMENT.md` change: the feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: the version client's commit handling and the footer's three states (Vitest + Testing Library, `fetch` and the client mocked).
  - Directory: beside the code in `frontend/src/` (project convention, `.claude/project-standards.md` Layout)
  - Naming: `version.test.ts`, `AppFooter.test.tsx`
- Integration tests: not warranted. No backend code, repository, model or endpoint changes; TEST-09's integration tests already cover the `commit` field of `GET /api/version`.
- E2E tests: criterion 1, the footer showing the 7-character commit in a real browser against the real backend, plus a stubbed 12-character commit and the `unknown` edge case. The TEST-08 spec is adjusted so it stays green when a commit is present.
  - Directory: e2e/tests/
  - File: TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one scenario per criterion plus the unknown-commit edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | E2E | `shows the first 7 characters of the commit GET /api/version reports`, `shortens a 12-character commit to 7 characters next to the version`, `renders the version and the 7-character commit once it resolves`, `returns the version and the first 7 characters of the commit` | — |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error | Unit | `renders the app name without a version while the request is pending`, `renders the app name without a version when the request fails`, `renders the version alone when the backend reports an unknown commit`, `returns a null commit when the backend reports unknown`, `returns a null commit when the commit is missing or not a string` | verifying it needs no navigation or interaction: pending and failure are client states a mocked promise holds deterministically, which a browser run cannot do without stubbing the same thing |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the version and the 7-character commit once it resolves`, `renders the app name without a version while the request is pending`, `renders the app name without a version when the request fails` | the criterion is the existence of the component test itself, so the component tests are its coverage |

The E2E spec also carries the edge case `shows the version alone when /api/version reports an unknown commit` (stubbed `commit: "unknown"`), which backs criterion 2 in the browser without being its covering tier. The pending test must additionally assert that `app-footer-commit` is absent, and the failure test that the text matches neither `undefined` nor `unknown`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit next to the version | Real backend: wait for the `GET /api/version` response, read `version` and `commit`, expect `app-footer` text `Task Notes v{version} ({commit.slice(0,7)})`, or the version alone when `commit` is `unknown`. Stubbed: `page.route` fulfils `{"version":"0.1.0","commit":"1b2117a2a35e"}`, expect exactly `Task Notes v0.1.0 (1b2117a)` and `app-footer-commit` visible | Given the backend runs with BUILD_COMMIT set When I open the landing page Then the footer reads the version followed by the first 7 characters of the commit |
| 2 | Pending or failed request shows the version alone, never `undefined` or an error | covered at Unit, see Criterion coverage; browser edge case: stubbed `commit: "unknown"` shows `Task Notes v0.1.0` with no `app-footer-commit` | Given the version request is blocked When I open the landing page Then the footer reads Task Notes with no undefined or error text |
| 3 | A component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend test suite When I run the AppFooter and version client tests Then the run passes |

## Manual verification plan
<!--
  Ports and compose usage follow the TEST-08 and TEST-09 UAT scripts:
  backend http://localhost:8010, frontend http://localhost:5183.
-->
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version
Prerequisites: the stack runs per `docs/DEVELOPMENT.md` (backend `http://localhost:8010`, frontend `http://localhost:5183`); browser DevTools available.
1. In a terminal at the repository root run `BUILD_COMMIT=1b2117a2a35e0a2cafb6223fdbed8c26b06a9673 docker compose up -d backend` → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → the body is `{"version":"0.1.0","commit":"1b2117a2a35e"}` (the version is whatever `backend/pyproject.toml` says; `0.1.0` at the time of writing).
3. Open `http://localhost:5183/` → the landing page shows the `Task Notes` heading and the footer at the bottom.
4. Read the footer → it reads exactly `Task Notes v0.1.0 (1b2117a)`: the version from step 2, then the first 7 characters of its commit in brackets.
5. In the Elements panel select the `<footer>` and expand it → it carries `data-version-state="resolved"` and contains a `<span data-testid="app-footer-commit">` holding ` (1b2117a)`.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: backend still running with the `BUILD_COMMIT` from Criterion 1; DevTools open on the Network tab.
1. Set Network throttling to `Slow 3G` and reload `http://localhost:5183/` → while `GET /api/version` is pending the footer reads exactly `Task Notes`, with no `v`, no brackets, no `undefined` and no loading text.
2. Wait for the request to complete → the footer changes to `Task Notes v0.1.0 (1b2117a)`; set throttling back to `No throttling`.
3. In the Network request blocking panel add the pattern `*/api/version`, enable it and reload → the request shows as blocked and the footer reads exactly `Task Notes`, with no `undefined`, `null`, `unknown`, error text or empty brackets, and `<footer>` carries `data-version-state="unavailable"`.
4. Remove the blocking pattern, then in the terminal run `docker compose up -d backend` with `BUILD_COMMIT` unset in your shell and `.env` → `curl -s http://localhost:8010/api/version` shows `"commit":"unknown"`.
5. Reload `http://localhost:5183/` → the footer reads exactly `Task Notes v0.1.0`: the version alone, with no `unknown`, no brackets and no `app-footer-commit` span in the Elements panel.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains the tests `renders the version and the 7-character commit once it resolves`, `renders the app name without a version while the request is pending` and `renders the app name without a version when the request fails`.
