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
The tracker item carries 75 comments (three pages of 25, a fourth page empty, no threaded replies). 74 are framework `mayker-dev:` / `[mayker-dev]` bot notices from earlier runs and are not actionable. The one remaining line is below; no human comment carries a correction or amendment, so the description stands as written.
- Comment (tracker): "Pull request: https://github.com/bemayker/framework-improvement/pull/1246" → not acted on because it is a bare link to an earlier run's PR, carrying no requirement, correction or question.
- Assumption (criterion 2, no comment resolves it): version and commit arrive in the same `GET /api/version` response, so while that request is pending or after it fails there is no version to show alone. The footer then reads exactly `Task Notes`, the state TEST-08 already ships, and never `undefined`, `null`, `unknown` or an error text. "The version alone" (`Task Notes v{version}`) is what the footer shows when the response succeeds with a usable version but no usable commit: `commit` missing, not a string, blank, or the backend's `unknown` sentinel (TEST-09's `DEFAULT_BUILD_COMMIT`). Recorded as a scope reading, not a change to the criterion.
- Assumption (criterion 1): the backend already cuts the commit to 12 characters (TEST-09, `BUILD_COMMIT_LENGTH = 12`); the frontend cuts it again to its first 7 for display, so a later change to the backend length does not change the footer.

## Plan Overview
Frontend only. The version API client (`frontend/src/api/version.ts`, TEST-08) is widened to return both the version and a display-ready short commit from the one `GET /api/version` call, and `AppFooter` renders the commit, in parentheses and its own `data-testid="app-commit"` span, after the version span. Pending and failed requests keep TEST-08's `Task Notes` state; a usable version with no usable commit renders the version alone. `LandingPage.tsx` is NOT modified: it already renders `<AppFooter />` and needs no change, so this item does not touch the file BUG-04 plans on. TEST-08's E2E spec asserts the whole footer text exactly, which would fail on any stack built with `BUILD_COMMIT` set; its footer assertion is narrowed so it holds with or without a commit. No backend change: TEST-09 already returns `commit`.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `fetchAppVersion()` now returns `AppVersion | null`, where `AppVersion = { version: string; commit: string | null }`. The version rule is unchanged (non-string, blank or `unknown` version means `null`, the whole result is `null`). The commit is normalized in the client, as a data transformation: a string, trimmed, not blank and not `unknown`, cut to its first 7 characters (`SHORT_COMMIT_LENGTH = 7`, with a why-comment); otherwise `commit: null`. Error behaviour unchanged: a non-OK response throws.
  - `frontend/src/components/AppFooter.tsx`: state becomes `AppVersion | null`. Rendering: `Task Notes` always; when a version is known, a space and `<span data-testid="app-version">v{version}</span>`; when the commit is also non-null, a space and `<span data-testid="app-commit">({commit})</span>`. The success text is `Task Notes v0.1.0 (0123456)`. Loading, `null` result and rejected request all leave exactly `Task Notes`.
  - `frontend/src/components/LandingPage.tsx`: no change.
- Routes: none.
- State management: local `useState` in `AppFooter`, as TEST-08 left it; the existing `isMounted` guard is kept.
- Design reference notes: AI freestyle. The commit span inherits the footer's existing style (`fontSize 0.875rem`, `color #5f5f5f`, `marginTop 1.5rem` on the footer); no new style values.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05/TEST-09; consumed, not changed)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}`; `commit` is `"unknown"` when `BUILD_COMMIT` is unset or blank, otherwise its first 12 characters.
- Frontend client contract: `fetchAppVersion(): Promise<{ version: string; commit: string | null } | null>`; for the response above it resolves `{ version: "0.1.0", commit: "0123456" }`, for `commit: "unknown"` it resolves `{ version: "0.1.0", commit: null }`.

## Technology Selection
- Commit shortening: chose `String.prototype.trim` and `slice(0, 7)` from the language's standard library over any helper or dependency, because a few lines cover it.
- Commit display: chose a plain `<span>` in the existing component over a new component or a formatting dependency; no stdlib, platform or installed alternative is needed beyond JSX.
- No net-new module or dependency: every entry below modifies an existing file except the TEST-10 E2E spec and UAT artifacts, which use the installed Playwright.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: E2E spec for criterion 1, with the `/api/version` response fulfilled through `page.route` so the commit is deterministic, plus the `unknown`-commit edge case
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus the unknown-commit edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/TEST-10/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }` with the commit normalized to its first 7 characters or `null`
- [A] frontend/src/api/version.test.ts: unit tests for the commit normalization; existing version tests updated to the new return shape
- [A] frontend/src/components/AppFooter.tsx: render the short commit in a `data-testid="app-commit"` span after the version
- [A] frontend/src/components/AppFooter.test.tsx: component tests for success with a commit, version alone, pending and failure; existing tests updated to the new mock shape
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: narrow the first test's exact whole-footer assertion to `toContainText` on `Task Notes v{version}` (the exact `app-version` assertion stays), so it holds when the stack sets `BUILD_COMMIT`

No dependency is added or changed, so no lockfile changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test infrastructure changes.

## Testing Strategy
- Unit tests: the version client's commit normalization (usable commit cut to 7; missing, non-string, blank and `unknown` commit give `null`; version rules unchanged) and the `AppFooter` render states (version and commit, version alone, pending, failed). Vitest with Testing Library, mocking `fetch` and `fetchAppVersion` as TEST-08's tests do.
  - Directory: beside the source, `frontend/src/api/` and `frontend/src/components/` (the frontend's existing convention)
  - Naming: `{Module}.test.ts` / `{Component}.test.tsx`
- Integration tests: not warranted. No repository, model, migration or endpoint changes (`testing_standards.md` Section 6); the endpoint's own integration tests are TEST-09's.
- E2E tests: criterion 1 only, on the landing page with the `/api/version` response fulfilled by `page.route` (`{"version": "0.1.0", "commit": "0123456789ab"}` and an `unknown` edge case). TEST-08's spec narrowed as listed in the manifest.
  - Directory: `e2e/tests/`
  - File: `e2e/tests/TEST-10_footer_build_commit.spec.ts`
- UAT scenarios: one per criterion plus the unknown-commit edge case.
  - Directory: `e2e/uat/scenarios/`, scripts in `e2e/uat/scripts/`

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added. | E2E | `shows the first 7 characters of the build commit next to the version`, `shows the version alone when the backend reports the unknown commit` | — |
| 2 | While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error. | Unit | `renders only the app name while the version is loading`, `renders only the app name when the version request fails`, `renders the version alone when the backend reports no usable commit`, `returns a null commit when the backend reports none that is usable` | verifying it needs no navigation or interaction: the pending and failed states are render branches of one component, deterministic only with a mocked client, and TEST-08's E2E spec already covers the unreachable-endpoint footer |
| 3 | A component test covers the success, pending and failure paths. | Unit | `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading`, `renders only the app name when the version request fails` | the criterion asks for a component test itself, which is the Vitest tier |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the first 7 characters of the commit next to the version | Fulfil `/api/version` with `{"version": "0.1.0", "commit": "0123456789ab"}`, open `/`, expect `app-footer` text `Task Notes v0.1.0 (0123456)` and `app-commit` text `(0123456)`; edge: `commit` `unknown` gives `Task Notes v0.1.0` and no `app-commit` | Given the backend reports commit 0123456789ab, When I open the landing page, Then the footer reads Task Notes v0.1.0 (0123456) |
| 2 | Pending or failed request shows no undefined or error | covered at Unit, see Criterion coverage | Given the version endpoint is unreachable, When I open the landing page, Then the footer reads Task Notes and shows no undefined or error |
| 3 | Component test covers success, pending, failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter tests, Then they pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.
Prerequisites: the stack is built with a commit set, from the repository root: `BUILD_COMMIT=0123456789abcdef docker compose up --build -d`.
1. Open `http://localhost:8010/api/version` in the browser → the JSON reads `"commit": "0123456789ab"` next to a `"version"` value (for example `"0.1.0"`).
2. Open `http://localhost:5183/` → the landing page shows the `Task Notes` title and the note form.
3. Read the footer at the bottom of the page → it reads `Task Notes v{version} (0123456)`, for example `Task Notes v0.1.0 (0123456)`: exactly 7 commit characters in parentheses after the version.
4. Rebuild without a commit: `docker compose up --build -d` (no `BUILD_COMMIT`), then reload `http://localhost:5183/` → the footer reads `Task Notes v{version}` with no parentheses and no `unknown`.

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
Prerequisites: the stack is running as in Criterion 1, step 4 or with `BUILD_COMMIT` set.
1. Stop the backend: `docker compose stop backend`.
2. Reload `http://localhost:5183/` → the footer reads exactly `Task Notes`; nowhere on the page does `undefined`, `null`, `unknown` or an error message appear.
3. In the browser developer tools, Network tab, set throttling to `Slow 3G`, start the backend again with `docker compose start backend`, and reload `http://localhost:5183/` → while `/api/version` is still pending the footer reads `Task Notes`; once it completes it reads `Task Notes v{version}` (plus the commit in parentheses when the build set one).

### Criterion 3: A component test covers the success, pending and failure paths.
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Read the test titles in the output → they include `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading` and `renders only the app name when the version request fails`.
