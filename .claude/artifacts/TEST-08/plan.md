# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What:** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Notes:** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component. Amended by the tracker correction comment (below): the single declared source is the backend's version, read at runtime from `GET /api/version`, never `frontend/package.json`.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
- Comment (tracker): "Correction to the description before this gets built.

The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own.

This matters because the two can diverge in exactly the situation where knowing the version is useful: a partial deploy. A footer that reports the frontend bundle's version tells you nothing about which API you are actually talking to, which is the question anyone reads a version string to answer.

Two consequences I want handled explicitly rather than assumed:

The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted.
This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: the comment overrides criterion 2 and the description's package.json option. The footer fetches `GET /api/version` at runtime through a new client module (`frontend/src/api/version.ts`) and shows the backend's version, never `package.json`'s. Each consequence, decided and recorded:
  (a) Backend change: **none is made, stated here on purpose.** `GET /api/version` already exists on main (TEST-05: `backend/app/routers/version.py`, registered in `backend/app/main.py`, returning `{"version": "<[project].version of backend/pyproject.toml>"}`, or the sentinel `"unknown"` when package metadata is absent). Adding it again would register a duplicate route on the same path. The item stays frontend-only with a runtime dependency on TEST-05's endpoint (TEST-05 is already upstream of TEST-08 in the map), so no `[B]` entry appears in the File Manifest and `## Backend Plan` says so.
  (b) Loading state: the footer reads exactly `Task Notes`, with no version element in the DOM. Rejected: a "loading…" word (the request settles in milliseconds, so it would flash) and a blank footer (loses the app name).
  (c) Failure state (network error, non-2xx, a body without a non-blank string `version`, or the backend's `"unknown"` sentinel): the footer reads exactly `Task Notes`, with no version element. Rejected: a blank footer (loses the app name, and is the "empty gap" criterion 3 forbids) and a footer reading `unknown` (criterion 3 says the footer renders *without* the version when it cannot be resolved, and `unknown` is the backend's own placeholder, not a version). Assumption recorded: loading and failure render identically; the comment asked for the choice to be recorded, not for them to differ.
  Knock-on, handled explicitly: TEST-04's E2E spec, Gherkin scenarios and manual UAT script assert the `frontend/package.json` version, which becomes false by design; they are re-pointed to the version the backend reported to the page. TEST-04's own `.claude/artifacts/TEST-04/uat_script.md` is that item's historical build artifact and is left untouched.
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #25, squash a9695cc on main). It is one of the two Arm E items again because playbook Section 4 step 3 requires the same items both times. Code revert pending: the operator reverts a9695cc (with 8794a99 and ffbfc12) on the sandbox main in one chore/* PR before the run. Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → not acted on because it is an operator note about sandbox state, not a change to the feature. Read against the current tree: `frontend/src/components/AppFooter.tsx` on main (d993ef4e) still imports `version` from `package.json` and no `frontend/src/api/version.ts` exists, so the revert it describes is in place and this plan starts from TEST-04's footer.
- The remaining 31 comments on the item are framework `mayker-dev: PR opened for TEST-08 …` and `plan PR opened` notices from earlier runs (non-actionable, not carried). Every comment read has `reply_count` 0, so there were no threaded replies.

## Plan Overview
Frontend-only change. A new API client module fetches `GET /api/version` from this project's own backend; `AppFooter` calls it once on mount and renders `Task Notes v{version}` once a usable version arrives, or exactly `Task Notes` while loading and when the version cannot be resolved. The API base URL, today a module constant in `frontend/src/api/notes.ts`, moves to one shared module so the notes and version clients read one source (`coding_standards.md`, deployment-dependent values: one value, one source). `LandingPage.tsx` is not modified: the footer owns its own fetch, so the page component keeps rendering `<AppFooter />` as it does now. Tests: component tests for both footer paths, unit tests for the client, a TEST-08 E2E spec, and TEST-04's E2E/UAT artifacts re-pointed off `package.json`.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/config.ts` (new): exports `API_BASE_URL`, `import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim from `notes.ts`.
  - `frontend/src/api/notes.ts` (modified): imports `API_BASE_URL` from `./config` instead of declaring its own; behaviour unchanged.
  - `frontend/src/api/version.ts` (new): `fetchAppVersion(): Promise<string | null>`. Calls `${API_BASE_URL}/api/version`; on a non-OK response throws `Loading the version failed: {status} {statusText}` (the notes client's convention); otherwise returns the trimmed `version` when it is a non-blank string other than `"unknown"`, and `null` for every other body (missing field, non-string, blank, the sentinel).
  - `frontend/src/components/AppFooter.tsx` (modified): drops the `package.json` import; holds `version: string | null` state (initially `null`), calls `fetchAppVersion()` once in `useEffect` with an `isMounted` guard (same pattern as `LandingPage`'s notes load), sets the state on a non-null result, and swallows a rejection (footer stays at the app name). Renders `<footer data-testid="app-footer">Task Notes</footer>` and, only when `version` is non-null, appends ` ` plus `<span data-testid="app-version">v{version}</span>`, so the unresolved footer's text is exactly `Task Notes` with no trailing space, `undefined` or `null`.
- Routes: none.
- State management: local `useState` in `AppFooter`; no shared state.
- Design reference notes: AI freestyle (Design Reference mode NONE). Keep the existing footer style unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem; the version span inherits it, no style of its own.

## Backend Plan
No backend changes required. `GET /api/version` already exists (TEST-05); see `## Re-Plan Feedback` (a) for why the correction comment's "add a GET /api/version endpoint" is satisfied by the existing route rather than a new one.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` on `API_BASE_URL` (existing, TEST-05)
- Request: no body, no parameters
- Response: 200, `{"version": "0.1.0"}`; the value is `[project].version` of `backend/pyproject.toml`, or `"unknown"` when the distribution metadata is not installed. The frontend treats `"unknown"`, a blank string or a missing/non-string field as unresolved.

## Technology Selection
- Version fetch (`frontend/src/api/version.ts`): chose the browser's native `fetch` (as `notes.ts` already does) over adding a data-fetching dependency such as axios or react-query, because one GET on mount needs nothing more.
- Shared base URL (`frontend/src/api/config.ts`): chose a plain module export over a config library or a Vite `define`, because `import.meta.env` (already used by `notes.ts`) covers it; it is a move, not new logic.
- Footer loading/failure state: chose React's own `useState`/`useEffect` over a state library, because it is one local value.
- No new dependency is added, so `frontend/package.json` and `frontend/package-lock.json` do not change.

## File Manifest
### New files
- [A] frontend/src/api/config.ts: the one `API_BASE_URL` source shared by the notes and version clients
- [A] frontend/src/api/version.ts: `fetchAppVersion()` client for `GET /api/version`
- [A] frontend/src/api/version.test.ts: Vitest unit tests for the version client (fetch stubbed)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: Playwright spec, footer shows the backend's version, and shows only the app name when the endpoint fails
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/TEST-08/uat_script.md: build-feature Section 14 step 3 copy of the manual UAT script

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./config` instead of declaring it
- [A] frontend/src/components/AppFooter.tsx: fetch the version on mount; render `Task Notes v{version}` or exactly `Task Notes`
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; assert version present, loading, unresolved and rejected paths; drop the `package.json` assertion
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` so the footer test asserts the mocked backend version instead of `package.json`'s
- [D] e2e/tests/TEST-04_page_footer.spec.ts: re-point its version assertions from `frontend/package.json` to the version the page received from `GET /api/version`
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: re-point the version scenario from `frontend/package.json` to the backend's `GET /api/version`
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: re-point the prerequisite and step 4 from `frontend/package.json` to the backend's `GET /api/version`

No dependency changes, so no lockfile is regenerated. No change to project structure, run configuration, dependencies or test infrastructure, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit. `frontend/src/components/LandingPage.tsx` is deliberately not modified.

## Testing Strategy
- Unit tests: the version client (`fetchAppVersion` happy path, non-OK throw, unusable body and sentinel to `null`, configured base URL) and the footer component (version present, loading, unresolved, rejected), with the client mocked in the component tests.
  - Directory: next to the source, `frontend/src/api/` and `frontend/src/components/` (the frontend's existing Vitest convention; the `backend/tests/unit/` directory in CLAUDE.md is the backend's)
  - Naming: `{module}.test.ts(x)`
- Integration tests: no backend code changes, so no integration test is warranted (the endpoint's own integration test is TEST-05's and is unchanged).
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: the footer showing the backend's version on the landing page against the real stack; one edge-case spec with `/api/version` aborted via `page.route`, footer text exactly `Task Notes`. The expected version is read from the `/api/version` response the page itself makes (`page.waitForResponse`), so no URL or version literal is hardcoded. TEST-04's spec is re-pointed the same way.
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the unreachable-endpoint edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend's version in the landing page footer` | — |
| 2 | The version comes from a single declared source (the backend's `GET /api/version`, per the correction), never a string typed into the component | Unit | `returns the version the backend reports, from the default base URL`, `renders the version the backend reports` | verifying it needs no navigation or interaction: it is which source the client calls and that the component renders the client's value, not a literal |
| 3 | When the version cannot be resolved, the footer renders without it, no `undefined`, `null` or empty gap | Unit | `renders only the app name when the version cannot be resolved`, `renders only the app name when the version request fails`, `returns null when the backend reports the unknown sentinel` | verifying it needs no navigation or interaction: it is a render rule for a mocked unresolved value (the E2E edge-case spec `shows only the app name when the version endpoint is unreachable` exercises it once more in the browser) |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version the backend reports`, `renders only the app name when the version cannot be resolved` | the criterion itself names the component-test tier |

Further test titles the builder writes (not criterion rows): `renders only the app name while the version is loading`, `throws with the status and reason when the response is not OK`, `returns null when the body has no usable version`, `uses VITE_API_BASE_URL instead of the default when it is configured` (version client), and the existing `renders the application name`, `is exposed as the contentinfo landmark and carries the app-footer test id`, `renders the footer with the app name and version` kept with the client mocked.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Go to `/`, capture the `/api/version` response, expect `app-footer` to read `Task Notes v{that version}` | Given the app and backend are running, When I open the landing page, Then the footer shows "Task Notes v" and the backend's version |
| 2 | Single declared source (backend) | covered at Unit, see Criterion coverage | Given the backend reports version X, When I open the landing page, Then the footer's version equals X and not frontend/package.json's |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage (plus the edge-case spec aborting `/api/version`) | Given the version endpoint is unreachable, When I open the landing page, Then the footer reads exactly "Task Notes" |
| 4 | Component test covers both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When it runs, Then the AppFooter tests for both paths pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: backend running on http://localhost:8010 via `uv run` (so package metadata is installed), frontend dev server on http://localhost:5183.
1. Open http://localhost:8010/api/version in a browser tab → the page shows JSON such as `{"version":"0.1.0"}`; note the value.
2. Open http://localhost:5183/ → the landing page shows the "Task Notes" heading.
3. Scroll to the bottom of the page and read the footer → it reads `Task Notes v` followed by exactly the value noted in step 1.

### Criterion 2: The version comes from a single declared source (the backend), never a string typed into the component
Prerequisites: as Criterion 1; `frontend/package.json` declares `"version": "0.0.0"`.
1. Open http://localhost:8010/api/version → note the reported value (for example `0.1.0`).
2. Open http://localhost:5183/ and read the footer → its version equals the backend's value from step 1, and not `0.0.0` from `frontend/package.json`.
3. Open `frontend/src/components/AppFooter.tsx` in an editor → it contains no version literal and no `package.json` import; the version comes from `fetchAppVersion` in `frontend/src/api/version.ts`.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: frontend dev server on http://localhost:5183; backend stopped.
1. Stop the backend (Ctrl+C in its terminal) and confirm http://localhost:8010/api/version no longer loads → the browser shows a connection error.
2. Open http://localhost:5183/ and read the footer → it reads exactly `Task Notes`, with no `v`, no `undefined`, no `null` and no trailing gap.
3. Open the browser DevTools Elements panel and select the footer → it contains the text `Task Notes` and no `app-version` element.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed test and the command exits 0.
2. Read the test titles in the output → they include `renders the version the backend reports` and `renders only the app name when the version cannot be resolved`.
