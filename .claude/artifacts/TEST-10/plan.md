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
No human feedback exists on this item. The tracker task (ClickUp 123k99cwybm) carries 63 comments over three pages (25, 25 and 13), and every one starts with "mayker-dev": each is a framework status note from an earlier autonomous run, none has threaded replies (`reply_count` 0 on all), so none is carried as a `Comment (tracker)` line. There are no PR comments, because this is a first plan for this run and the branch does not exist yet. There is no merged-since notice in the dispatch.

Assumption on criterion 2, recorded as a scope reading rather than a block (`user_story_alignment.md` Section 4): the version and the commit come back in the same `GET /api/version` response, so while that request is pending or after it fails there is no version to show. The footer then reads exactly `Task Notes`, unchanged from TEST-08's pending and failure states. It never shows `undefined`, `null`, `unknown` or an error text. "The version alone" (`Task Notes v{version}`) is what the footer shows when the request succeeds with a usable version but the commit is missing, not a string, blank, or the backend's `unknown` sentinel (TEST-09's default when BUILD_COMMIT is unset).

Assumption on criterion 1: the commit renders in parentheses after the version, `Task Notes v0.1.0 (1b2117a)`, in its own `data-testid="app-footer-commit"` span. When the version itself is unusable (TEST-08 returns no version), the commit is not shown on its own: the criterion places it next to the version.

## Plan Overview
Frontend only. Two files change, each with its test file: the version API client returns the commit alongside the version, and the footer renders it.

1. `frontend/src/api/version.ts`: `fetchAppVersion()` changes its return type from `string | null` to `AppVersion | null`, with `type AppVersion = { version: string; commit: string | null }`. The version normalization is unchanged (trim, blank and `unknown` are null, so the whole result is null). The commit is normalized the same way and then cut to its first 7 characters: not a string, blank after trim, or `unknown` gives `commit: null`. The client still never throws.
2. `frontend/src/components/AppFooter.tsx`: state becomes `AppVersion | null`; the version span is unchanged, and a second span `data-testid="app-footer-commit"` with the text ` ({commit})` renders only when both the version and the commit are present.

No backend change: TEST-09 already serves `{"version", "commit"}` with the commit cut to 12 characters and `unknown` as its default (read in `backend/app/schemas/version.py` and `backend/app/services/version_service.py`). TEST-08's E2E spec asserts `toContainText("Task Notes v{version}")` and, on an aborted request, `toHaveText("Task Notes")`; both still hold, so no TEST-08 or TEST-04 spec changes.

## Frontend Plan
- Components to create/modify: modify `frontend/src/components/AppFooter.tsx` (state type `AppVersion | null`, add the `app-footer-commit` span); modify `frontend/src/api/version.ts` (export `AppVersion`, return the 7-character commit alongside the version, `SHORT_COMMIT_LENGTH = 7`).
- Routes: none.
- State management: local `useState<AppVersion | null>(null)` in `AppFooter`, filled once by the existing mount effect; the `isMounted` guard stays.
- Design reference notes: AI freestyle. The commit span inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`); no new style values are introduced.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05 and TEST-09; consumed, not changed)
- Request: no body, no parameters.
- Response: `200` with `{"version": "0.1.0", "commit": "1b2117a9c3d4"}`; `commit` is at most 12 characters, or `"unknown"` when BUILD_COMMIT is unset.
- Frontend client contract: `fetchAppVersion(): Promise<AppVersion | null>`, where `null` means no usable version (network error, non-OK status, bad JSON, missing, blank or `unknown` version) and `commit` is the first 7 characters of the trimmed commit, or `null` when it is missing, not a string, blank or `unknown`. Example for the response above: `{ version: "0.1.0", commit: "1b2117a" }`.

## Technology Selection
- Commit shortening: chose `String.prototype.slice(0, 7)` from the language's standard library over any helper or dependency, because a single built-in call covers it.
- No net-new component, module or dependency: the change extends the existing `api/version.ts` client and `AppFooter` component, and the tests use the Vitest, Testing Library and Playwright setup already installed.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: Playwright spec, `/api/version` fulfilled through `page.route` with a fixed commit, asserting the footer text with the 7-character commit, plus the unknown-commit edge case
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per acceptance criterion plus an edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3

### Modified files
- [A] frontend/src/api/version.ts: export `AppVersion`, return `{ version, commit }` with the commit normalized and cut to 7 characters
- [A] frontend/src/api/version.test.ts: existing cases updated to the object return shape; new commit cases
- [A] frontend/src/components/AppFooter.tsx: render the `app-footer-commit` span next to the version
- [A] frontend/src/components/AppFooter.test.tsx: mocks updated to the object shape; success, version-alone, pending and failure paths
- [A] frontend/src/components/LandingPage.test.tsx: the `fetchAppVersion` mock in `beforeEach` (line 34, `fetchAppVersionMock.mockResolvedValue(BACKEND_VERSION)`) updated to the object shape, `{ version: BACKEND_VERSION, commit: null }`, so the existing footer test (`renders the footer with the app name and version`) keeps asserting `Task Notes v3.1.4` instead of rendering `Task Notes vundefined`; no new test and no other change in the file

No dependency is added or changed, so no lockfile changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure (BUILD_COMMIT is already documented by TEST-09 in `.env.example`).

## Testing Strategy
- Unit tests: `fetchAppVersion` commit normalization (Vitest, `fetch` stubbed); `AppFooter` render paths with `fetchAppVersion` mocked (Vitest and Testing Library). These are the component tests criterion 3 asks for.
  - Directory: beside the code under `frontend/src/` (project standards, Layout: "tests beside the code"); `CLAUDE.md`'s unit test directory is the backend's.
  - Naming: `{Module}.test.ts(x)`, matching `AppFooter.test.tsx` and `version.test.ts`.
- Integration tests: not warranted. No repository, model, migration or router changes (`testing_standards.md` Section 6, questions 2 and 3).
  - Directory: backend/tests/integration/ (untouched)
- E2E tests: criterion 1 only, in a real browser on the landing page. `/api/version` is fulfilled through `page.route` with `{"version": "0.1.0", "commit": "1b2117a9c3d4"}` because the CI and default stacks run with BUILD_COMMIT unset (commit `unknown`), so a real-backend spec could not show a commit. One edge-case spec: commit `unknown` gives the version alone.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus the unknown-commit edge case.
  - Directory: e2e/uat/scenarios/

Existing tests that must keep passing unchanged: `e2e/tests/TEST-08_footer_app_version.spec.ts` and `e2e/tests/TEST-04_page_footer.spec.ts` (both use `toContainText` for the success path and `toHaveText("Task Notes")` only on an aborted request).

Existing test that must be updated to keep passing: `frontend/src/components/LandingPage.test.tsx` mocks `fetchAppVersion` with a bare string (`fetchAppVersionMock.mockResolvedValue(BACKEND_VERSION)`, line 34) and asserts `Task Notes v3.1.4` (lines 55 to 63). Once `fetchAppVersion()` returns `{ version, commit }`, that test would render `Task Notes vundefined` and fail the test gate, so its mock changes to `{ version: BACKEND_VERSION, commit: null }` and its assertions stay as they are.

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added. | E2E | `shows the first 7 characters of the build commit next to the version`, `shows the version alone when the backend reports no build commit`, `returns the version and the commit cut to its first 7 characters`, `shows the first 7 characters of the commit next to the version` | — |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error. | Unit | `renders only the app name while the version is loading`, `renders only the app name when the version cannot be resolved`, `shows the version alone when the commit is missing, blank or unknown`, `returns a null commit when the commit is missing, blank, not a string or unknown` | verifying it needs no navigation or interaction: the pending and failed states are controlled by mocking `fetchAppVersion`, which a browser can only approximate with timing, and TEST-08's spec already covers the aborted-request footer in the browser |
| 3 | A component test covers the success, pending and failure paths. | Unit | `shows the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading`, `renders only the app name when the version cannot be resolved` | the criterion is itself a requirement for component tests, which are unit-tier Vitest tests in `AppFooter.test.tsx` |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the 7-character commit next to the version | Fulfil `/api/version` with `{"version": "0.1.0", "commit": "1b2117a9c3d4"}`, open `/`, expect `app-footer` to have text `Task Notes v0.1.0 (1b2117a)` and `app-footer-commit` to contain `1b2117a`; edge case with commit `unknown` expects `Task Notes v0.1.0` and no `app-footer-commit` | Given the backend was built with commit 1b2117a9c3d4 When I open the landing page Then the footer reads "Task Notes v0.1.0 (1b2117a)" |
| 2 | Pending or failed request shows no `undefined` or error | covered at Unit, see Criterion coverage | Given the version endpoint is unreachable When I open the landing page Then the footer reads "Task Notes" and shows no "undefined" or error |
| 3 | Component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend unit tests When I run AppFooter.test.tsx Then the success, pending and failure tests pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
Prerequisites: Docker running; no other stack holding ports 8010, 5183 and 5442 (the ports `docker-compose.yml` publishes); repository root as the working directory.
1. In a terminal, run `BUILD_COMMIT=1b2117a9c3d4e5f60718293a4b5c6d7e8f901234 docker compose up --build -d` → the backend, frontend and database containers report as started.
2. Open `http://localhost:8010/api/version` in a browser → the JSON shows `"commit": "1b2117a9c3d4"` and a `"version"` value, for example `"0.1.0"`; note the version.
3. Open `http://localhost:5183/` → the landing page loads with the "Task Notes" heading.
4. Scroll to the footer at the bottom of the page → it reads `Task Notes v{the version from step 2} (1b2117a)`, exactly 7 commit characters inside the parentheses.
5. Run `docker compose down`, then `docker compose up --build -d` with no BUILD_COMMIT set, and reload `http://localhost:5183/` → the footer reads `Task Notes v{version}` with no parentheses and no `unknown`.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
Prerequisites: the stack from Criterion 1 step 1 running with BUILD_COMMIT set.
1. Open `http://localhost:5183/` in Chrome, open DevTools → Network, and set throttling to "Slow 3G"; reload → for a moment before `/api/version` completes, the footer reads `Task Notes` only, with no `undefined`, `null` or error text.
2. In DevTools → Network, right-click the `/api/version` request and choose "Block request URL", then reload → the footer reads exactly `Task Notes`, with no `undefined`, `null`, `(` or error text.
3. Remove the block in DevTools → Network request blocking and reload → the footer reads `Task Notes v{version} (1b2117a)` again.

### Criterion 3: A component test covers the success, pending and failure paths.
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it holds a success test (`shows the first 7 characters of the commit next to the version`), a pending test (`renders only the app name while the version is loading`) and a failure test (`renders only the app name when the version cannot be resolved`).
