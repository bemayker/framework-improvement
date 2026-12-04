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
- Comment (tracker): none actionable. All 66 comments on the item (three pages of `clickup_get_task_comments`, 25 + 25 + 16, none with replies) are `mayker-dev:` bot notes from earlier runs; no human-authored comment exists, so nothing overrides the description. → Addressed by: not acted on because no human comment exists.
- Assumption (criterion 2): the version and the commit arrive in the same `GET /api/version` response (TEST-08 dropped the build-time frontend version in favour of the backend's), so while that request is pending or after it fails no version is known. The footer then reads exactly `Task Notes`, TEST-08's existing pending and failure state, and never `undefined`, `null`, `unknown` or an error text. "The version alone" (`Task Notes v{version}`) is shown when the request succeeds but the commit is missing, not a string, blank, or the backend's `unknown` sentinel (`backend/app/core/config.py` DEFAULT_BUILD_COMMIT). → Addressed by: AppFooter states below; recorded in the PR's Decisions.
- Assumption (format): the commit is rendered as ` (abc1234)` after the version, in its own `data-testid="app-commit"` span, e.g. `Task Notes v0.1.0 (abc1234)`. A commit shorter than 7 characters is shown whole. → Addressed by: Frontend Plan.
- Merged since the last plan: n/a (fresh plan; no earlier TEST-10 plan exists in this checkout, dependencies TEST-08 #1151 and TEST-09 #1150 are on main at 811dcfcd).

## Plan Overview
Frontend only. The version API client (`frontend/src/api/version.ts`) already calls `GET /api/version` but discards the `commit` field TEST-09 added. It is widened to return `{ version, commit }`, with the commit normalised to its first 7 characters or `null` when unusable. `AppFooter` renders the commit in a span after the version span. No backend, routing or state-library change.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `fetchVersion()` now resolves to `AppVersion | null`, where `type AppVersion = { version: string; commit: string | null }` (exported). A new internal `usableCommit(body)` returns `null` for a non-string, blank or `unknown` commit, else `commit.slice(0, 7)` (constant `SHORT_COMMIT_LENGTH = 7`). An unusable version still makes the whole result `null`, unchanged; a network error, non-OK status or bad JSON still resolves `null`, never throws.
  - `frontend/src/components/AppFooter.tsx`: state becomes `AppVersion | null`. Render `{APP_NAME}`, then when the state is non-null `<span data-testid="app-version"> v{version}</span>`, then when `commit !== null` `<span data-testid="app-commit"> ({commit})</span>`. Pending and failure keep the state `null`, so the footer reads `Task Notes`.
  - `frontend/src/components/LandingPage.test.tsx`: the `fetchVersion` mock resolves `{ version: BACKEND_VERSION, commit: null }` instead of a bare string, so the existing footer assertion keeps its meaning. `LandingPage.tsx` itself is not touched.
- Routes: none.
- State management: local `useState` in `AppFooter`, as TEST-08 left it.
- Design reference notes: AI freestyle. The commit span inherits the footer's existing style (0.875rem, #5f5f5f); no new style values.

## Backend Plan
No backend changes required. `GET /api/version` already returns `commit` (TEST-09, `backend/app/schemas/version.py`).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (consumed, unchanged; base from `VITE_API_BASE_URL`, default `http://localhost:8010`)
- Request: none
- Response: `{"version": "0.1.0", "commit": "abcdef123456"}` (backend cuts the commit to 12 characters; `"unknown"` when BUILD_COMMIT is unset or blank)
- Client result: `{ version: "0.1.0", commit: "abcdef1" }`, or `{ version: "0.1.0", commit: null }` for an unusable commit, or `null` on any failure.

## Technology Selection
- Commit shortening: chose `String.prototype.slice(0, 7)` (standard library) over any formatting dependency; nothing else is needed.
- Fetching: chose the existing `fetch`-based client in `frontend/src/api/version.ts` (already installed path) over a new client or a second request.
- No net-new component, module or dependency is introduced; the E2E spec uses the installed `@playwright/test` `page.route` to fix the response.

## File Manifest
### New files
- [D] e2e/tests/TEST-10_footer_build_commit.spec.ts: browser spec for criterion 1 plus the no-commit edge case, with `/api/version` fulfilled by `page.route`
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: return `AppVersion | null` with a normalised 7-character commit
- [A] frontend/src/api/version.test.ts: update existing expectations to the object shape; add commit normalisation tests
- [A] frontend/src/components/AppFooter.tsx: render the commit span after the version span
- [A] frontend/src/components/AppFooter.test.tsx: success, pending and failure paths with the commit; existing tests moved to the new mock shape
- [A] frontend/src/components/LandingPage.test.tsx: `fetchVersion` mock returns the object shape (test file only; LandingPage.tsx untouched)

No dependency is added or changed, so no lockfile is regenerated. Neither README.md nor docs/DEVELOPMENT.md needs an edit: no project structure, run configuration, dependency or test infrastructure change.

## Testing Strategy
- Unit tests: Vitest. Version client normalisation (`version.test.ts`) and the AppFooter component states (`AppFooter.test.tsx`), with `fetch` and `fetchVersion` mocked.
  - Directory: beside the source under `frontend/src/` (project-standards Layout: each component next to its `.test.tsx`)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: no backend code changes, so no integration tier is warranted; the endpoint is already covered by TEST-09's integration tests.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: the landing page footer shows `Task Notes v{version} ({7-char commit})` and, for `unknown`, the version alone. `/api/version` is fulfilled with `page.route` on its exact path (as TEST-08 does), because CI runs with BUILD_COMMIT unset.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-10_footer_build_commit.spec.ts
- UAT scenarios: one per criterion plus the no-commit edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | Footer shows the first 7 characters of the commit next to the version | E2E | `shows the short build commit next to the version in the footer`, `renders the first 7 characters of the commit next to the version`, `returns the version with the first 7 characters of the commit` | — |
| 2 | While pending or on failure the footer shows the version alone, never `undefined` or an error | Unit | `renders only the app name while the version is loading`, `renders only the app name when the version request fails`, `never renders undefined or null text for the version`, `renders the version alone when the commit is not usable`, `returns a null commit when the commit is missing, blank or unknown` | verifying it needs no navigation or interaction: it is the component's pending and failure state with the client mocked; TEST-08's E2E failure spec already covers the browser path |
| 3 | A component test covers the success, pending and failure paths | Unit | `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading`, `renders only the app name when the version request fails` | verifying it needs no navigation or interaction: the criterion is itself a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Commit next to version | Fulfil `/api/version` with `{"version":"0.1.0","commit":"abcdef123456"}`, go to `/`, expect `app-footer` text `Task Notes v0.1.0 (abcdef1)`; edge: commit `unknown` gives `Task Notes v0.1.0` and no `app-commit` | Given the backend reports commit abcdef123456 When I open the landing page Then the footer reads Task Notes v0.1.0 (abcdef1) |
| 2 | Pending or failed shows no broken text | covered at Unit, see Criterion coverage | Given the backend is stopped When I open the landing page Then the footer reads Task Notes with no undefined or error |
| 3 | Component test covers three paths | covered at Unit, see Criterion coverage | Given the frontend test suite When it runs Then the AppFooter success, pending and failure tests pass |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: the stack started from the repo root with `BUILD_COMMIT=abcdef123456 docker compose up --build -d`.
1. Open `http://localhost:8010/api/version` in a browser → the JSON shows `"commit": "abcdef123456"` and a `"version"` value, e.g. `0.1.0`.
2. Navigate to `http://localhost:5183/` → the landing page loads with the `Task Notes` heading.
3. Read the footer at the bottom of the page → it reads `Task Notes v0.1.0 (abcdef1)`: the version from step 1, then the first 7 characters of the commit in parentheses.

### Criterion 2: While pending or on failure the footer shows no broken text
Prerequisites: the stack running as for criterion 1.
1. On `http://localhost:5183/`, open DevTools → Network, set throttling to `Slow 3G`, and reload → while `/api/version` is pending the footer reads `Task Notes` only, with no `undefined`, `null` or error text.
2. Run `docker compose stop backend`, then reload `http://localhost:5183/` → the footer reads `Task Notes` only, with no `undefined`, `null`, `unknown` or error text.
3. Run `BUILD_COMMIT= docker compose up --build -d backend` (the backend restarts with no commit, so it reports `unknown`), then reload `http://localhost:5183/` → the footer reads `Task Notes v0.1.0`, the version alone, with no parentheses and no `unknown`.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: the summary line reports no failed or errored test and the command exits 0.
2. Read the test titles in the output → they include `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading` and `renders only the app name when the version request fails`.
