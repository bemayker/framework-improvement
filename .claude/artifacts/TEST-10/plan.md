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
Tracker comments read: 60 on ClickUp task 123k99cwybm (three pages: 25, 25, 10), every one an automated post prefixed `mayker-dev:` from earlier delivery runs. Human comments: 0, so no comment overrides the description and none is carried as a `Comment (tracker)` line. No PR review comments (first plan of this run) and no merged-since notice in the dispatch.

Recorded assumption on criterion 2 (ambiguity, decided rather than blocked, per `user_story_alignment.md` Section 4): `GET /api/version` returns the version and the commit in one response (`backend/app/schemas/version.py`), so while that request is pending or after it fails no version is known either and there is nothing to show "alone". In those states the footer keeps TEST-08's text, exactly `Task Notes`, and never shows `undefined`, `null`, `unknown` or an error. "The version alone" (`Task Notes v{version}`) is what the footer shows when the request succeeds but the commit is not usable: missing, not a string, blank, or the backend's `unknown` sentinel (`backend/app/core/config.py` `DEFAULT_BUILD_COMMIT`, which the default compose stack and CI both produce because they leave `BUILD_COMMIT` unset). A build-time version that stays visible while loading would be new scope and is not planned.

## Plan Overview
Frontend only. The version API client (`frontend/src/api/version.ts`) starts returning both fields of `GET /api/version`: the version, with its existing rules unchanged, and the commit cut to its first 7 characters, or `null` when the commit is not usable. `AppFooter` renders the commit in its own span after the version span, so the footer reads `Task Notes v0.1.0 (0123456)`. Pending and failure states are unchanged from TEST-08. No backend change: TEST-09 already serves a 12-character `commit`.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: export a type `AppVersion` (`version: string`, `commit: string | null`). `getAppVersion()` keeps its name and its version rules (non-OK response, non-string, blank or `unknown` version still throw `Version unavailable` or the status error) and now resolves to an `AppVersion`. The commit is read from `body.commit`: when it is a string whose trimmed value is non-empty and not `unknown`, the result is its first 7 characters (`COMMIT_DISPLAY_LENGTH = 7`); otherwise `null`. An unusable commit never throws: the version is still worth showing.
  - `frontend/src/components/AppFooter.tsx`: state holds `AppVersion | null` instead of `string | null`. Render stays `Task Notes`, then the existing `<span data-testid="app-footer-version"> v{version}</span>` when resolved, then, only when the commit is non-null, `<span data-testid="app-footer-commit"> ({commit})</span>`. The `catch` stays silent, as TEST-08 left it.
- Routes: none.
- State management: local `useState` in `AppFooter`, unchanged pattern.
- Design reference notes: AI freestyle. The commit span inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`); no new style values.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version (unchanged, TEST-09)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}`; `commit` is at most 12 characters, and `unknown` when `BUILD_COMMIT` is unset or blank.
- Client shape after this item: `getAppVersion()` resolves to `{"version": "0.1.0", "commit": "0123456"}`, or `{"version": "0.1.0", "commit": null}` when the commit is missing, blank or `unknown`; it rejects exactly as before when the version is unusable or the request fails.

## Technology Selection
- Commit shortening: chose `String.prototype.trim` and `slice(0, 7)` from the standard library over any helper or dependency, because nothing more is needed.
- Commit display: chose a plain `<span>` in the existing footer over a new component, because a single inline value needs no component of its own.
- No net-new module or dependency: both changed files exist, and the tests extend the existing Vitest and Playwright setups.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: E2E specs for criterion 1 and its edge case, with `/api/version` fulfilled through `page.route` so the commit is known regardless of `BUILD_COMMIT`
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus one edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: export `AppVersion`; `getAppVersion()` resolves to version plus a 7-character commit or `null`
- [A] frontend/src/api/version.test.ts: update the existing version assertions to the new shape; add commit cases (cut to 7, missing, blank, `unknown`, non-string)
- [A] frontend/src/components/AppFooter.tsx: hold `AppVersion` in state; render the `app-footer-commit` span when the commit is non-null
- [A] frontend/src/components/AppFooter.test.tsx: success with a commit, version alone with a null commit, and the pending and failure paths asserted against the new mock shape
- [A] frontend/src/components/LandingPage.test.tsx: the `getAppVersion` mock resolves to `{ version: "9.8.7", commit: null }` instead of a bare string (a type change only; assertions unchanged)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: the success spec's whole-footer equality `Task Notes v{version}` becomes an assertion on the `app-footer-version` span plus a footer `toContainText`, because TEST-10 deliberately appends the commit whenever `BUILD_COMMIT` is set

No dependency changes, so no lockfile changes. No change to project structure, run configuration, dependencies or test infrastructure, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit.

## Testing Strategy
- Unit tests: the version client's commit normalization (`frontend/src/api/version.test.ts`) and the footer's three render paths plus the version-alone case (`frontend/src/components/AppFooter.test.tsx`), Vitest with React Testing Library, `getAppVersion` mocked in the component test.
  - Directory: co-located under `frontend/src/` (`*.test.ts`, `*.test.tsx`), per `.claude/project-standards.md` Layout
  - Naming: `{Module}.test.ts(x)`
- Integration tests: not warranted. No repository, model, migration or endpoint changes (`testing_standards.md` Section 6); TEST-09's integration tests already cover `GET /api/version`.
  - Directory: backend/tests/integration/ (untouched)
- E2E tests: criterion 1 in a real browser on `/`, with `/api/version` fulfilled as `{"version": "0.1.0", "commit": "0123456789ab"}`, plus the edge case `commit: "unknown"` showing the version alone.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus one edge case (commit `unknown`).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version | E2E | `shows the short build commit next to the version in the footer`, `shows the version alone when the backend reports no build commit` | (E2E row) the client-to-browser wiring (base URL, CORS) only fails in a browser, so the visible footer on `/` is checked there; the unit tests below cover the logic |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error | Unit | `renders only the app name while the version is loading`, `renders without the version when it cannot be resolved`, `shows the version alone when the commit is unusable`, `returns a null commit when it is missing, blank or unknown` | verifying it needs no navigation or interaction: it is the component's render of a mocked pending, rejected or commit-less client result |
| 3 | A component test covers the success, pending and failure paths | Unit | `shows the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading`, `renders without the version when it cannot be resolved` | the criterion is itself the component test; it needs no browser |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the 7-character commit next to the version | Open `/` with `/api/version` fulfilled as version `0.1.0`, commit `0123456789ab`; expect `app-footer` text `Task Notes v0.1.0 (0123456)` and `app-footer-commit` visible. Edge: commit `unknown` gives `Task Notes v0.1.0` and no `app-footer-commit` | Given the backend reports version 0.1.0 and commit 0123456789ab, When I open the landing page, Then the footer reads "Task Notes v0.1.0 (0123456)" |
| 2 | Pending or failed request shows no `undefined` or error | covered at Unit, see Criterion coverage | Given the version endpoint is unreachable, When I open the landing page, Then the footer reads "Task Notes" and shows no undefined or error text |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter component tests, Then the success, pending and failure tests pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version
Prerequisites: from the repository root, start the stack with a known commit: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up --build -d`, and wait until `http://localhost:8010/api/version` answers.
1. Open `http://localhost:8010/api/version` in the browser → the JSON reads `{"version":"0.1.0","commit":"0123456789ab"}`.
2. Open `http://localhost:5183/` → the landing page shows the heading "Task Notes".
3. Scroll to the footer at the bottom of the page → it reads exactly `Task Notes v0.1.0 (0123456)`: seven characters of the commit, in parentheses, after the version.
4. Restart the backend without a commit: `docker compose up -d --force-recreate backend` with `BUILD_COMMIT` unset in the shell, then reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`, with no parentheses and no `unknown`.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error
Prerequisites: the stack from Criterion 1 is running.
1. Open `http://localhost:5183/` with the browser DevTools open on the Network tab, throttling set to "Slow 3G" → while `/api/version` is still pending, the footer reads `Task Notes` only, with no `undefined`, `null` or error text.
2. Stop the backend: `docker compose stop backend`, then reload `http://localhost:5183/` → `/api/version` fails in the Network tab, and the footer reads exactly `Task Notes`, with no version, no commit, no `undefined` and no error message.
3. Start it again: `docker compose start backend`, then reload → the footer shows the version again.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run lists `shows the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading` and `renders without the version when it cannot be resolved`, its summary line reports no failed or errored test, and the command exits 0.
