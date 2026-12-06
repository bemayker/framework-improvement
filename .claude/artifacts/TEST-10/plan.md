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
- [ ] 2. While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error. (Reading recorded under Re-Plan Feedback: version and commit arrive in the same response, so "the version alone" is what shows when the response carries no usable commit; while pending or failed no version is known either, and the footer keeps TEST-08's exact `Task Notes`.)
- [ ] 3. A component test covers the success, pending and failure paths.

## Re-Plan Feedback
Comment thread read in full: 74 comments over 3 pages (25, 25, 24), none with threaded replies (every `reply_count` is 0). 73 are framework notes (`mayker-dev:` or `[mayker-dev]` PR notices from earlier runs) and are ignored as input. One comment carries no framework prefix and is recorded below.

- Comment (tracker, id 1200230000186047, newest): "Pull request: https://github.com/bemayker/framework-improvement/pull/1246" → not acted on because it is a bare link to an earlier run's PR with no request, correction or amendment to the description; nothing in it overrides the feature text. None actionable.
- Assumption (no comment), criterion 2: `GET /api/version` returns `version` and `commit` in one body (TEST-09, backend/app/schemas/version.py), so while the request is pending or after it fails there is no version to show alone. The footer then reads exactly `Task Notes`, TEST-08's recorded loading and failure state, which already satisfies "never `undefined` or an error". "The version alone" (`Task Notes v{version}`) is what the footer shows when the request succeeds with a usable version but the commit is missing, not a string, blank, or the backend's `"unknown"` sentinel (DEFAULT_BUILD_COMMIT in backend/app/core/config.py, the value every stack reports while BUILD_COMMIT is unset, CI included). Showing a version before the request resolves would need a second, build-time version source, which TEST-08's correction comment explicitly forbade.
- Assumption (no comment): the commit renders in parentheses after the version, in its own element: `Task Notes v0.1.0 (3f9c2ab)`, with `(3f9c2ab)` in `<span data-testid="app-commit">`. The backend already cuts the commit to 12 characters (BUILD_COMMIT_LENGTH in version_service.py); the footer takes the first 7 of what it receives.
- Assumption (no comment): the client keeps its name `getBackendVersion` and widens its result from a string to `{ version, commit }`, so the change to the LandingPage test is one mock value, not a rename (keeps the overlap with BUG-04 to one line, see shared_risks.md). A body whose `commit` is not a string is tolerated (`commit: null`), so an older backend still shows its version.
- Assumption (no comment): TEST-08's E2E spec asserts the exact footer text `Task Notes v{version}`, which becomes false on any stack with BUILD_COMMIT set. Its footer assertion is relaxed to `toContainText`, keeping the exact `app-version` assertion. TEST-08's Gherkin and UAT script read "followed by that version", which stays true, so they are not modified.
- Merged since the last plan: n/a (fresh plan, plan base 125ce040 is the current origin/main tip; no `[merged-since]` lines in the dispatch).

## Plan Overview
Frontend-only change. The version client returns both fields of the existing TEST-09 `GET /api/version` response; AppFooter renders `Task Notes v{version} ({first 7 of commit})` when both are usable, `Task Notes v{version}` when the commit is not usable, and exactly `Task Notes` while loading or on failure (unchanged from TEST-08). No backend, configuration, LandingPage.tsx, NoteForm.tsx or notes.ts change. Tests: client and component unit tests extended, one mock value in the LandingPage test, a new E2E spec with a fulfilled `/api/version` route, TEST-08's E2E footer assertion relaxed.

## Frontend Plan
- Components to create/modify:
  - frontend/src/api/version.ts (modify): `VersionResponse = { version: string; commit: string | null }`. `getBackendVersion(): Promise<VersionResponse>` keeps the URL, the non-OK error and the "no string version" error unchanged; it returns `{ version: body.version, commit: typeof body.commit === "string" ? body.commit : null }`. Update the doc comment.
  - frontend/src/components/AppFooter.tsx (modify): state becomes `{ version: string; commit: string | null } | null`. On resolve, the version rule is TEST-08's (trimmed, non-empty, not `"unknown"`, else state stays `null`). The commit counts only when its trimmed text is non-empty and not `"unknown"`; it is stored as its first 7 characters (constant `SHORT_COMMIT_LENGTH = 7` with a why-comment: the criterion's short commit; the backend sends 12). Render: `null` → `Task Notes`; version without commit → `Task Notes <span data-testid="app-version">v{version}</span>`; both → the same plus ` <span data-testid="app-commit">({commit})</span>`. `footerStyle`, `data-testid="app-footer"`, the `isMounted` guard and the silent catch are unchanged.
- Routes: none.
- State management: local component state in AppFooter, as TEST-08 left it.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required. `GET /api/version` already returns `commit` (TEST-09, merged): backend/app/routers/version.py, schemas/version.py, services/version_service.py.

## API Integration Plan
No external API integration.

## API Contract
Existing internal endpoint (TEST-05, extended by TEST-09), consumed unchanged:
- Method: GET
- URL: /api/version (on `API_BASE_URL`, default `http://localhost:8010`)
- Request: no body, no parameters
- Response: 200, `{"version": "0.1.0", "commit": "3f9c2ab71d04"}`; `commit` is `"unknown"` when BUILD_COMMIT is unset (the default in docker-compose.yml and CI), which the footer treats as no commit.

## Technology Selection
- No net-new component, module or dependency: the commit is one more field read by the existing `fetch` client in frontend/src/api/version.ts and one more conditional `<span>` in the existing AppFooter, using React's built-in `useState` and `useEffect` and `String.prototype.slice` from the standard library.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: E2E specs for the short commit in the footer and the version-alone case, with `/api/version` fulfilled by `page.route`
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios for TEST-10
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script for TEST-10
- [G] .claude/artifacts/TEST-10/uat_script.md: the artifact copy of the manual UAT script

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }`; a non-string commit becomes `null`
- [A] frontend/src/api/version.test.ts: assert the object result, and add the commit-tolerance tests
- [A] frontend/src/components/AppFooter.tsx: render the first 7 characters of a usable commit after the version
- [A] frontend/src/components/AppFooter.test.tsx: mocks resolve `{ version, commit }`; add the commit success, version-alone and pending/failure assertions
- [A] frontend/src/components/LandingPage.test.tsx: the `getBackendVersion` mock resolves `{ version: BACKEND_VERSION, commit: "unknown" }` instead of a string (one line; no other change)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: footer assertion relaxed from exact `toHaveText` to `toContainText`, so it holds when BUILD_COMMIT is set

No dependency is added or changed, so no lockfile changes. Neither README.md nor docs/DEVELOPMENT.md needs an edit: no project structure, run configuration, dependency or test-infrastructure change.

## Testing Strategy
- Unit tests: frontend Vitest. version.test.ts: the existing four tests keep their titles (the first now resolves to `{ version: "0.1.0", commit: "3f9c2ab71d04" }`), plus `returns a null commit when the body has no string commit`. AppFooter.test.tsx: existing TEST-08 tests keep their titles with object mocks; new tests below.
  - Directory: frontend/src/ beside each module (the project's frontend convention; CLAUDE.md's unit directory names the backend)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: none new. No backend code changes; the `commit` field is covered by TEST-09's backend/tests/integration/test_version_integration.py.
  - Directory: backend/tests/integration/
- E2E tests: the footer shows `(3f9c2ab)` after the version when `/api/version` answers a real commit; edge case: with commit `"unknown"` the footer shows the version alone. Both fulfil the route so the result does not depend on the stack's BUILD_COMMIT. TEST-08's spec relaxed as above.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus the version-alone edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from GET /api/version, next to the version | E2E | `shows the first 7 characters of the build commit next to the version`, `renders the first 7 characters of the commit after the version` | — |
| 2 | While pending or failed the footer shows the version alone (per the recorded reading), never undefined or an error | Unit | `reads exactly Task Notes while the version is loading`, `reads exactly Task Notes when the version request fails`, `renders the version alone when the commit is the unknown sentinel`, `renders the version alone when the commit is missing or blank`, `returns a null commit when the body has no string commit` | verifying it needs no navigation or interaction: it is a rendering rule over the client's result, pinned deterministically by mocked promises |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the commit after the version`, `reads exactly Task Notes while the version is loading`, `reads exactly Task Notes when the version request fails` | the criterion names a component test itself |

Further test ids the builder writes and keeps green (not mapped to a criterion): the E2E edge case `shows the version alone when the backend reports an unknown commit`, and TEST-08's existing tests under their unchanged titles.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the 7-character commit | `page.route` fulfils `/api/version` with `{"version":"0.1.0","commit":"3f9c2ab71d04"}`; open `/`; assert `app-footer` has text `Task Notes v0.1.0 (3f9c2ab)` and `app-commit` has text `(3f9c2ab)` | Given the backend runs with BUILD_COMMIT set, When I open the landing page, Then the footer reads the version followed by the first 7 characters of the commit in parentheses |
| 2 | Version alone, never undefined or an error | covered at Unit, see Criterion coverage (E2E edge case: commit `"unknown"` gives `Task Notes v0.1.0` and no `app-commit`) | Given the backend runs without BUILD_COMMIT, When I open the landing page, Then the footer reads "Task Notes v" and the version with no commit |
| 3 | Component test covers three paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter tests, Then they pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: from the repository root, start the stack with a commit set: `BUILD_COMMIT=3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8 docker compose up --build -d`. Frontend at http://localhost:5183, backend at http://localhost:8010.
1. Open http://localhost:8010/api/version → the body reads `{"version":"0.1.0","commit":"3f9c2ab71d04"}` (the version is whatever backend/pyproject.toml holds).
2. Open http://localhost:5183/ and scroll to the footer → it reads `Task Notes v0.1.0 (3f9c2ab)`: the version from step 1, then the first 7 characters of its commit in parentheses.
3. In dev tools, inspect the footer → it holds `<span data-testid="app-version">v0.1.0</span>` and `<span data-testid="app-commit">(3f9c2ab)</span>`.

### Criterion 2: Pending or failed shows no undefined or error; no usable commit shows the version alone
Prerequisites: the stack from criterion 1 is up.
1. In dev tools Network tab set throttling to "Slow 3G" and reload http://localhost:5183/ → while GET /api/version is pending the footer reads exactly `Task Notes`; when it answers it reads `Task Notes v0.1.0 (3f9c2ab)`. Set throttling back to "No throttling".
2. Stop the backend: `docker compose stop backend`, reload http://localhost:5183/ → the footer reads exactly `Task Notes`, with no `undefined`, `null`, `unknown` or error text.
3. Restart the backend without a commit: `docker compose up -d backend` (BUILD_COMMIT unset in this shell) → http://localhost:8010/api/version reads `{"version":"0.1.0","commit":"unknown"}`.
4. Reload http://localhost:5183/ → the footer reads exactly `Task Notes v0.1.0`, with no parentheses and no `unknown`; dev tools show no `app-commit` element.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. In the output, find `renders the first 7 characters of the commit after the version`, `reads exactly Task Notes while the version is loading` and `reads exactly Task Notes when the version request fails` → all three are listed as passed.

## Scope changes

- 2026-12-06 Criterion 2 read as: the footer shows "the version alone" (`Task Notes v{version}`, frontend/src/components/AppFooter.tsx) when the response has a usable version but the commit is missing, non-string, blank or "unknown"; while pending or failed it shows exactly `Task Notes`, since version and commit arrive in one response. Reason: no version is known before the response, and a second build-time version source was forbidden by TEST-08.
