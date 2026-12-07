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
- [ ] AC1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
- [ ] AC2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
- [ ] AC3: A component test covers the success, pending and failure paths.

## Re-Plan Feedback
- Comment (PR, orchestrator plan review, /deliver Section 6.2): "the File Manifest is not exact. The plan changes getAppVersion() from string | null to { version, commit } | null, and a third file that mocks that client is missing from the manifest ... frontend/src/components/LandingPage.test.tsx mocks the client with getAppVersionMock.mockResolvedValue("9.9.9") (line 34) and asserts the app-version span reads v9.9.9 (lines 55 to 60) ... the re-plan should state that every user of getAppVersion was checked." → Addressed by: option 1 of the two offered. `[A] frontend/src/components/LandingPage.test.tsx` is added to Modified files: its `beforeEach` mock becomes `getAppVersionMock.mockResolvedValue({ version: BACKEND_VERSION, commit: "abc1234" })`, so it matches the client's new return type and its existing assertion that `app-version` reads `v9.9.9` keeps passing unchanged. The file is also listed in `shared_risks.md` under modified files. Option 2 (keep `getAppVersion()` unchanged and expose the commit another way) was not taken: it would need a second client function or a second fetch of the same endpoint for one extra field, and the version and commit come from one response.
- Every user of `getAppVersion` was checked by a grep over `frontend/src` on main 105840e8: `frontend/src/api/version.ts` (definition), `frontend/src/api/version.test.ts`, `frontend/src/components/AppFooter.tsx`, `frontend/src/components/AppFooter.test.tsx` and `frontend/src/components/LandingPage.test.tsx`. All five are now in the File Manifest; there is no other caller or mock. `LandingPage.tsx` renders `AppFooter` but does not call the client, so it stays unmodified.
- The 7-character cut stays in scope: criterion 1 asks for the first 7 characters of the commit (confirmed by the orchestrator's feedback). Nothing else in the plan changed.
- Comment (tracker): none reported in the dispatch.
- Assumption (AC2, recorded per `user_story_alignment.md` Section 4): the version and the commit arrive in the same `GET /api/version` response, so while that request is pending or after it fails there is no version to show either. The footer then keeps TEST-08's existing behaviour, the app name `Task Notes` alone, with no commit and never `undefined`, `null`, `unknown` or an error text. "The version alone" is read as "no commit is shown"; it is also the rendering when the response carries a version but no usable commit (missing, empty, or the backend's `unknown` default from TEST-09).
- Assumption (AC1): a commit is only shown next to a version. If the backend reports no usable version (the `unknown` sentinel TEST-08 already hides), the footer shows the app name alone even if a commit is present, since the criterion places the commit "next to the version".
- Context: an earlier run's TEST-10 code was removed by reset faa339f6; this plan is written against current main 105840e8 (TEST-08 and TEST-09 merged), read from the code, not the earlier plan.

## Plan Overview
Frontend-only change to the footer TEST-08 added. The API client `frontend/src/api/version.ts` already fetches `GET /api/version` (which TEST-09 extended to `{"version", "commit"}`, commit cut to 12 characters, default `unknown`) but reads only `version`. It is extended to also read `commit`, normalize it (string, non-empty, not `unknown`) and cut it to its first 7 characters. `AppFooter.tsx` renders the short commit in its own span after the version span, so TEST-08's `app-version` span text (`v{version}`) and its E2E spec stay unchanged. The two test files that mock the client for the footer (`AppFooter.test.tsx`, `LandingPage.test.tsx`) move their mocks to the new return shape. No backend, no new dependency, no new route.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `getAppVersion()` changes its resolved value from `string | null` to `AppVersionInfo | null`, where `type AppVersionInfo = { version: string; commit: string | null }`. Null is still returned for an unusable version (the `unknown` sentinel, empty, non-string, null body), exactly as today. `commit` is the response's `commit` cut to `COMMIT_DISPLAY_LENGTH = 7` characters, or null when it is not a non-empty string or equals the `unknown` sentinel. A non-OK response still throws with the same message. The response type gains `commit: string`.
  - `frontend/src/components/AppFooter.tsx`: state holds `AppVersionInfo | null` instead of `string | null`. Render: `Task Notes`, then `<span data-testid="app-version"> v{version}</span>` (unchanged) when a version exists, then `<span data-testid="app-commit"> ({commit})</span>` only when both a version and a commit exist. Footer text on success: `Task Notes v0.1.0 (abc1234)`. Pending and failure paths keep rendering `Task Notes` alone. The cut to 7 characters lives in the client, not the component, so the component never formats raw API data.
  - `frontend/src/components/LandingPage.test.tsx`: test-only change. The `beforeEach` mock `getAppVersionMock.mockResolvedValue(BACKEND_VERSION)` becomes `getAppVersionMock.mockResolvedValue({ version: BACKEND_VERSION, commit: "abc1234" })`. The test `renders the footer with the app name and version` and its `app-version` assertion (`v9.9.9`) stay as they are. No new test in this file: the commit rendering is covered in `AppFooter.test.tsx`.
- Routes: none (the footer is already rendered by `LandingPage.tsx` on `/`; that file is not modified).
- State management: local component state in `AppFooter` (`useState` + `useEffect` with the existing `isMounted` guard), unchanged in shape apart from the value type.
- Design reference notes: AI freestyle (Design Reference mode NONE). The commit span inherits the footer's existing style (0.875rem, #5f5f5f); no new styles.

## Backend Plan
No backend changes required. TEST-09 already returns `commit` from `GET /api/version` (`backend/app/schemas/version.py`, `backend/app/services/version_service.py`, 12 characters, default `unknown` from `BUILD_COMMIT` in `backend/app/core/config.py`).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05/TEST-09; consumed, not changed)
- Request: no body, no parameters
- Response: 200 `{"version": "0.1.0", "commit": "abc1234def56"}`; `commit` is `"unknown"` when `BUILD_COMMIT` is unset or blank.
- Frontend client contract: `getAppVersion(): Promise<{ version: string; commit: string | null } | null>`; for the response above it resolves `{ version: "0.1.0", commit: "abc1234" }`; for `commit: "unknown"` it resolves `{ version: "0.1.0", commit: null }`; it throws on a non-OK response. Callers and mocks of this function: `AppFooter.tsx`, `AppFooter.test.tsx`, `LandingPage.test.tsx`, `version.test.ts` (all in the manifest).

## Technology Selection
- Commit shortening: chose `String.prototype.slice(0, 7)` from the language's standard library over any formatting helper or dependency, because the need is one string cut.
- Commit display: chose a plain `<span>` in the existing footer over a new component, because a single inline text node needs no component of its own.
- No new module, component or dependency is introduced; the change extends the existing client `frontend/src/api/version.ts` and component `frontend/src/components/AppFooter.tsx`.

## File Manifest
### New files
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from this plan's Manual verification plan
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: read and normalize `commit`, cut to 7 characters; return `{ version, commit }` or null
- [A] frontend/src/api/version.test.ts: update existing cases to the new return shape; add commit cases (cut to 7, unknown, missing, empty, non-string)
- [A] frontend/src/components/AppFooter.tsx: hold `AppVersionInfo` in state; render the `app-commit` span next to the version
- [A] frontend/src/components/AppFooter.test.tsx: update mocks to the new shape; add success-with-commit and version-without-commit cases; assert no `app-commit` on pending and failure
- [A] frontend/src/components/LandingPage.test.tsx: update the `getAppVersion` mock to `{ version: "9.9.9", commit: "abc1234" }`; the existing `app-version` assertion stays unchanged

No dependency changes, so no lockfile entry. No change to project structure, run configuration, dependencies or test infrastructure, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit. No E2E spec is planned: no criterion requires navigation or interaction (see Criterion coverage); TEST-08's existing `e2e/tests/TEST-08_footer_app_version.spec.ts` must keep passing unchanged, since the `app-version` span text stays `v{version}`.

## Testing Strategy
- Unit tests: the API client's parsing of `commit` (cut to 7, `unknown`, missing, empty, non-string) and `AppFooter`'s three render paths (success with commit, pending, failure) plus version-without-commit; Vitest + Testing Library, `getAppVersion` mocked in the component tests and `fetch` stubbed in the client test. `LandingPage.test.tsx` keeps its existing footer test, with its mock on the new shape.
  - Directory: colocated with the source under `frontend/src/` (project-standards Layout: colocated `*.test.tsx` per component)
  - Naming: `version.test.ts`, `AppFooter.test.tsx`, `LandingPage.test.tsx` (existing files)
- Integration tests: no backend change, so no new integration test; TEST-09's `backend/tests/integration/test_version_integration.py` already covers the endpoint's `commit` field.
  - Directory: backend/tests/integration/
- E2E tests: none new. Every criterion is a render of data on page load with no navigation or interaction, covered at unit level (`testing_standards.md` Section 6, asked per criterion). TEST-08's existing spec continues to cover the footer being present on `/`.
  - Directory: e2e/tests/
  - File: n/a for this feature (no spec)
- UAT scenarios: one scenario per criterion plus an edge case (backend reports `unknown` commit).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit next to the version | Unit | `returns the version and the commit cut to 7 characters`, `renders the first 7 characters of the commit next to the version` | verifying it needs no navigation or interaction: it is the client's parsing of the response plus the footer's render on mount |
| 2 | While pending or on failure the footer shows the version alone, never `undefined` or an error | Unit | `renders only the app name while the version request is pending`, `renders only the app name when the version request fails`, `renders the version alone when the backend reports no usable commit`, `returns a null commit when the backend reports the unknown sentinel or no commit` | verifying it needs no navigation or interaction: it is the component's pending and failure render states, driven by a mocked client |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version request is pending`, `renders only the app name when the version request fails` | the criterion itself names a component test, which is the unit tier |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows first 7 characters of the commit next to the version | covered at Unit, see Criterion coverage | Given the backend reports version 0.1.0 and commit abc1234def56, When I open the landing page, Then the footer reads "Task Notes v0.1.0 (abc1234)" |
| 2 | Pending or failure shows the version alone, never undefined or an error | covered at Unit, see Criterion coverage | Given the backend is stopped, When I open the landing page, Then the footer reads "Task Notes" with no commit, undefined or error |
| 3 | Component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run AppFooter.test.tsx, Then the run passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: the stack is started with `BUILD_COMMIT=abc1234def5678901234567890abcdef12345678` exported in the shell before `docker compose up -d --build` (compose passes it to the backend); frontend at http://localhost:5183.
1. Open `http://localhost:8010/api/version` in the browser → the JSON shows `"commit": "abc1234def56"` and a `"version"` value, for example `"0.1.0"`.
2. Open `http://localhost:5183/` → the landing page shows the `Task Notes` title, the note form and the footer at the bottom.
3. Read the footer → it reads `Task Notes v0.1.0 (abc1234)`: the version from step 1, then exactly the first 7 characters of the commit in parentheses.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: the stack is running as for Criterion 1.
1. Open `http://localhost:5183/`, open DevTools → Network, set throttling to `Slow 3G` and reload → while `/api/version` is still pending the footer reads `Task Notes` only, with no `(`, `undefined` or error text.
2. Stop the backend with `docker compose stop backend` and reload `http://localhost:5183/` → `/api/version` fails in the Network tab, and the footer reads `Task Notes` only, with no commit, no `undefined`, no `null` and no error message.
3. Start the backend again without `BUILD_COMMIT` (`unset BUILD_COMMIT` then `docker compose up -d backend`) and reload `http://localhost:5183/` → `/api/version` returns `"commit": "unknown"` and the footer reads `Task Notes v0.1.0` with no parentheses and no `unknown`.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/components/LandingPage.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains the tests `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version request is pending` and `renders only the app name when the version request fails`.
