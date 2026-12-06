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
- [ ] 1. The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
- [ ] 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
- [ ] 3. A component test covers the success, pending and failure paths.

## Re-Plan Feedback
- Comment (tracker): 76 comments read across 4 pages (newest 2026-12-05, oldest 2026-10-02), none with replies; every one is a framework bot post of the form "mayker-dev: PR opened for TEST-10 ..." or "Pull request: https://github.com/.../pull/N" from earlier delivery runs → Addressed by: not acted on as stakeholder feedback, because none is a human correction of the description. Most of them restate the same criterion 2 reading this plan also takes (below); two older ones (PR 417, PR 521) instead showed an "unknown" commit verbatim, which this plan does not follow because TEST-09 defines "unknown" as "no commit configured".
- Assumption (criterion 2): the version and the commit arrive in the same `GET /api/version` response, so while that request is pending or after it fails no version is known either. In those states the footer reads exactly "Task Notes", which is TEST-08's existing pending and failure state, and never `undefined`, `null`, "unknown" or an error. "The version alone" (`Task Notes v{version}`) is shown when the response succeeds but carries no usable commit: missing, not a string, blank, or the backend's "unknown" sentinel (TEST-09). Recorded as a scope reading, not a block.
- Assumption (format): the commit renders after the version in parentheses, `Task Notes v0.1.0 (0123456)`, inside its own `<span data-testid="app-commit">`, so the version span TEST-08 added keeps its exact text.
- Merged since the last plan: n/a (fresh plan, branched from current main 49082dcb).

## Plan Overview
Frontend only. The version client `frontend/src/api/version.ts` (TEST-08) already calls `GET /api/version`, which since TEST-09 returns `{ "version": "...", "commit": "..." }`. The client keeps its name `fetchAppVersion` and its never-throws contract but resolves to `{ version, commit } | null` instead of `string | null`; `commit` is normalized to `string | null`. `AppFooter.tsx` stores that object and renders the first 7 characters of the commit next to the version when a commit is present. No backend, routing or styling change. Keeping the function name means the `vi.mock("../api/version", ...)` factory in `LandingPage.test.tsx` stays valid; only its resolved value changes shape (one line).

## Frontend Plan
- Components to create/modify: `frontend/src/components/AppFooter.tsx` (state becomes `AppVersionInfo | null`; render `{APP_NAME}`, then when info is present ` v<span data-testid="app-version">{version}</span>`, then when `commit` is non-null ` (<span data-testid="app-commit">{commit.slice(0, 7)}</span>)`). `frontend/src/api/version.ts` (exported type `AppVersionInfo = { version: string; commit: string | null }`; `fetchAppVersion(): Promise<AppVersionInfo | null>`; version rules unchanged, so null for a non-OK response, a thrown fetch, unparseable JSON, a missing, blank or "unknown" version; commit trimmed, and null when missing, non-string, blank or "unknown").
- Routes: none.
- State management: local `useState` in `AppFooter`, as today; the existing `isMounted` guard stays.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (existing, TEST-05 and TEST-09; consumed, not changed)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}`; `commit` is at most 12 characters, or "unknown" when BUILD_COMMIT is unset or blank. The footer shows `commit.slice(0, 7)`, e.g. "0123456".

## Technology Selection
- Commit truncation: chose `String.prototype.slice(0, 7)` (language built-in) over any formatting helper or dependency, because the built-in covers it fully.
- Version and commit fetch: no net-new module; the existing `fetchAppVersion` client and native `fetch` are extended rather than adding a second request or a data-fetching library.
- This feature introduces no net-new component, module or dependency.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an edge case (commit "unknown" shows the version alone)
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: resolve to `{ version, commit } | null`; add the `AppVersionInfo` type and commit normalization
- [A] frontend/src/api/version.test.ts: update the success assertion to the object shape; add commit tests (reported commit, null for missing, blank, non-string and "unknown")
- [A] frontend/src/components/AppFooter.tsx: render the first 7 characters of the commit next to the version
- [A] frontend/src/components/AppFooter.test.tsx: success with commit, version alone without commit, pending, failure
- [A] frontend/src/components/LandingPage.test.tsx: change only the `fetchAppVersionMock.mockResolvedValue(...)` line in `beforeEach` to the object shape `{ version: MOCKED_VERSION, commit: null }`; nothing else in the file changes
No dependency changes, so no lockfile changes. Neither README.md nor docs/DEVELOPMENT.md needs an edit: project structure, run configuration, dependencies and test infrastructure are unchanged.

## Testing Strategy
- Unit tests: Vitest component tests for `AppFooter` (version client mocked) and client tests for `fetchAppVersion` (global `fetch` stubbed).
  - Directory: co-located under frontend/src/ (frontend/src/components/, frontend/src/api/), per the existing frontend convention
  - Naming: `{Module}.test.tsx` / `{module}.test.ts`
- Integration tests: no backend code changes, so none warranted; TEST-09's `backend/tests/integration/test_version_integration.py` already covers the `commit` field of the endpoint.
  - Directory: backend/tests/integration/
- E2E tests: no new spec. No criterion needs navigation or interaction to verify: the footer renders on load with no user action, and every state is reproducible by mocking the client. The existing TEST-08 and TEST-04 specs keep passing on the default stack, where BUILD_COMMIT is unset, the backend returns "unknown" and the footer shows the version alone.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: footer with a commit, version alone without one, pending and failure states.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | Unit | `renders the first 7 characters of the build commit next to the version`, `returns the commit the backend reports alongside the version` | verifying it needs no navigation or interaction: the footer renders on mount from the client's resolved value |
| 2 | While pending or on failure the footer shows the version alone, never `undefined` or an error | Unit | `renders exactly the app name while the version is loading`, `renders exactly the app name when the version cannot be resolved`, `renders the version alone when the build commit is unavailable`, `returns a null commit when it is missing, blank or the unknown sentinel` | verifying it needs no navigation or interaction: pending, failure and no-commit are states of the mocked client |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the build commit next to the version`, `renders exactly the app name while the version is loading`, `renders exactly the app name when the version cannot be resolved` | the criterion itself names a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the first 7 characters of the commit next to the version | covered at Unit, see Criterion coverage | Given the backend reports commit "0123456789ab" When I open the landing page Then the footer reads "Task Notes v{version} (0123456)" |
| 2 | Pending or failure shows no `undefined` or error | covered at Unit, see Criterion coverage | Given /api/version is unreachable When I open the landing page Then the footer reads "Task Notes" with no "undefined" |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend test suite When I run the AppFooter tests Then they pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: the stack is built with a commit set, e.g. `BUILD_COMMIT=0123456789abcdef docker compose up -d --build` from the repo root; the frontend is served at http://localhost:5183.
1. Open http://localhost:8000/api/version in the browser → the JSON shows `"commit": "0123456789ab"` and a `version` value, e.g. `"0.1.0"`.
2. Open http://localhost:5183/ → the landing page shows the "Task Notes" heading.
3. Scroll to the footer at the bottom of the page → it reads `Task Notes v0.1.0 (0123456)`: the version from step 1, then the first 7 characters of the commit in parentheses.

### Criterion 2: Pending or failure shows the version alone, never `undefined` or an error
Prerequisites: the stack from criterion 1 is running.
1. Open http://localhost:5183/ with the browser DevTools open, Network tab, throttling set to "Slow 3G" → while `/api/version` is still pending the footer reads exactly `Task Notes`, with no "undefined", "null" or error text.
2. Stop the backend with `docker compose stop backend`, then reload http://localhost:5183/ → the footer reads exactly `Task Notes`, with no "undefined", "null" or error text, and the page stays usable.
3. Restart without a commit: `docker compose up -d --build backend` with BUILD_COMMIT unset → http://localhost:8000/api/version shows `"commit": "unknown"`; reload http://localhost:5183/ → the footer reads `Task Notes v0.1.0` with no parentheses and no "unknown".

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read the test titles in the output → it lists `renders the first 7 characters of the build commit next to the version`, `renders exactly the app name while the version is loading` and `renders exactly the app name when the version cannot be resolved`.
