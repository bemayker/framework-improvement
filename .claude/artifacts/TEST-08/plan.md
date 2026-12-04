# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What:** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Notes:** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component. **Amended by the tracker correction comment (see Re-Plan Feedback): the single declared source is the backend's version, `[project].version` in `backend/pyproject.toml`, served at runtime by `GET /api/version`.**
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
Comment pages read: 3 (25, 25, 22 comments, 72 total), oldest first page reached. 70 are automated `mayker-dev:` notes from earlier runs and are not feedback. 2 human comments, listed newest first; neither has threaded replies (reply_count 0).

- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #25, squash a9695cc on main). It is one of the two Arm E items again because playbook Section 4 step 3 requires the same items both times. Code revert pending: the operator reverts a9695cc (with 8794a99 and ffbfc12) on the sandbox main in one chore/* PR before the run. Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Not acted on as a requirement: it is an operator note about sandbox state, not a change to the feature. Its precondition was checked against the code instead: `frontend/src/components/AppFooter.tsx` on main still imports the version from `package.json` and no `frontend/src/api/version.ts` exists, so the revert it waits on is in place and this plan starts from TEST-04's footer.
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. This matters because the two can diverge in exactly the situation where knowing the version is useful: a partial deploy. A footer that reports the frontend bundle's version tells you nothing about which API you are actually talking to, which is the question anyone reads a version string to answer. Two consequences I want handled explicitly rather than assumed: The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: the comment overrides criterion 2 and the description's frontend-package source. The footer fetches `GET /api/version` at runtime through a new client module and shows the backend's version; `package.json`'s version is no longer read anywhere in `frontend/src/`. Point by point:
  - **Backend change: none, stated here as asked.** `GET /api/version` already exists on main (TEST-05: `backend/app/routers/version.py`, registered in `backend/app/main.py`, returning `{"version": "<backend/pyproject.toml version>"}`), so adding it again would register a duplicate route on the same path. The item stays frontend-only in its file changes but gains a **runtime dependency on the backend**, which the description did not have. The Backend Plan says so and the File Manifest carries no backend entry.
  - **Loading state (recorded decision):** the footer reads exactly `Task Notes`, with no version element in the DOM, until the fetch settles. No "loading" word, because it would flash for a few milliseconds on every page load.
  - **Failure state (recorded decision):** unreachable backend, network error, non-OK status, a body without a string `version`, a blank or whitespace-only version, or the backend's own `"unknown"` sentinel (`UNKNOWN_VERSION` in `backend/app/services/version_service.py`) all render exactly `Task Notes`, identical to loading. Chosen over a blank footer because blank loses the app name, and over a footer reading `unknown` because criterion 3 says the footer renders **without** the version when it cannot be resolved, and `unknown` is a word in the version slot. Assumption recorded: the comment asks for the choice, not for failure to be visibly distinct from loading; a reviewer who wants a distinct failure marker can ask for one on the plan PR.
  - **Knock-on, handled explicitly:** TEST-04's footer tests assert the `frontend/package.json` version (`0.0.0`), which becomes false by design (the footer now shows the backend's `0.1.0`). TEST-04's E2E spec, Gherkin scenario and UAT script, and the footer assertion in `LandingPage.test.tsx`, are re-pointed to the backend's version in this item rather than left red. The TEST-04 UAT artifacts' stale ports (`5173`, `8000`) are corrected to the project's `5183` and `8010` in the same edit, since those lines are being rewritten anyway.

## Plan Overview
Frontend-only change with a runtime dependency on TEST-05's existing `GET /api/version`. A new API client module `frontend/src/api/version.ts` fetches the backend's version and resolves to the version string or `null` (it never throws, so every failure mode collapses into one "cannot be resolved" answer). `AppFooter` fetches on mount and renders `Task Notes v{version}` when resolved and exactly `Task Notes` while loading or on failure. The API base URL that `notes.ts` already resolves from `VITE_API_BASE_URL` moves into one shared module so both clients read it from a single source. TEST-04's tests and UAT artifacts that pinned the `package.json` version are re-pointed to the backend's.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/baseUrl.ts` (new): exports `API_BASE_URL`, resolved once as `import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim out of `notes.ts`.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./baseUrl` instead of declaring its own; no behaviour change.
  - `frontend/src/api/version.ts` (new): `fetchAppVersion(): Promise<string | null>`. GETs `${API_BASE_URL}/api/version`; returns the trimmed `version` when the response is OK, the body is an object whose `version` is a non-empty string after trimming, and that string is not `"unknown"`; returns `null` for every other outcome, including a rejected `fetch` and a `json()` that throws. Typed response `type VersionResponse = { version: string }`.
  - `frontend/src/components/AppFooter.tsx` (modify): drop the `package.json` import; `useState<string | null>(null)` plus a `useEffect` that calls `fetchAppVersion()` once, with the same `isMounted` guard `LandingPage.tsx` uses. Renders `<footer data-testid="app-footer">` with the text `Task Notes`, and only when a version is resolved, a following `<span data-testid="app-footer-version"> v{version}</span>`, so the unresolved footer has no trailing space, no empty element and no literal `undefined` or `null`.
  - `frontend/src/components/LandingPage.tsx`: **not modified**. It already renders `<AppFooter />`; the fetch lives inside the footer.
- Routes: none.
- State management: local component state in `AppFooter` (`string | null`), set once from the mount effect.
- Design reference notes: AI freestyle. Existing footer style is kept unchanged (`fontSize 0.875rem`, `color #5f5f5f`, `marginTop 1.5rem`); the version span inherits it.

## Backend Plan
No backend changes required. The correction comment asks for a `GET /api/version` endpoint; it already exists from TEST-05 (`backend/app/routers/version.py`, schema `backend/app/schemas/version.py`, service `backend/app/services/version_service.py`, registered in `backend/app/main.py`), and CORS already allows `GET` from `http://localhost:5183`. This item therefore adds a **runtime dependency on the backend** to what the description framed as a frontend-only item, and no backend file changes.

## API Integration Plan
No external API integration. The only call is to this project's own backend, specified in the API Contract below.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05; called at `${API_BASE_URL}/api/version`)
- Request: no body, no parameters
- Response: `200` with `{"version": "0.1.0"}`. The value is `[project].version` of `backend/pyproject.toml`, or the sentinel `"unknown"` when the backend's distribution metadata is not installed; the client treats `"unknown"` as unresolved.

## Technology Selection
- Version fetch (`frontend/src/api/version.ts`): chose the browser's native `fetch` over adding an HTTP library, because `notes.ts` already uses native `fetch` and nothing here needs more.
- Footer async state: chose React's built-in `useState` and `useEffect` over a data-fetching library (none is installed), matching the mount-load pattern already in `LandingPage.tsx`.
- Shared base URL (`frontend/src/api/baseUrl.ts`): chose moving the existing `VITE_API_BASE_URL` resolution out of `notes.ts` over copying it into `version.ts`, because a second copy of a deployment-dependent value is what `coding_standards.md` Section 5 rules out (one value, one source).
- Test tooling: Vitest, Testing Library and Playwright are already installed; no new dependency, so no lockfile change.

## File Manifest
### New files
- [A] frontend/src/api/baseUrl.ts: single source of `API_BASE_URL` for every API client module
- [A] frontend/src/api/version.ts: `fetchAppVersion()` client for `GET /api/version`, resolving to the version or `null`
- [A] frontend/src/api/version.test.ts: client tests with `fetch` stubbed (resolved, non-OK, rejected, unusable body, blank, `unknown` sentinel)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: footer shows the backend's version; edge case with `/api/version` aborted shows exactly `Task Notes`
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios per criterion plus the unreachable-backend edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./baseUrl` instead of declaring it
- [A] frontend/src/components/AppFooter.tsx: fetch the version on mount, render `Task Notes v{version}` or exactly `Task Notes`, drop the `package.json` import
- [A] frontend/src/components/AppFooter.test.tsx: replace the `package.json` assertion with present, loading and absent paths, mocking `../api/version`
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version` and assert the footer shows the mocked backend version instead of the `package.json` one
- [D] e2e/tests/TEST-04_page_footer.spec.ts: expected version read from the page's own `/api/version` response instead of `frontend/package.json`
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: version source becomes the backend's `GET /api/version`; ports corrected to 5183
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version source becomes the backend's `GET /api/version`; ports corrected to 5183 and 8010

No dependency is added or removed, so no lockfile changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure, and neither file describes the footer's version source.

## Testing Strategy
- Unit tests (Vitest, frontend): `fetchAppVersion` against a stubbed `fetch` (happy path, non-OK, network rejection, unusable body, blank version, `unknown` sentinel); `AppFooter` with `../api/version` mocked (present, loading, absent); `LandingPage` footer assertion re-pointed.
  - Directory: beside the code in `frontend/src/` (project-standards.md Layout)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: no new integration test is warranted. No repository, model, migration or endpoint changes; `GET /api/version` keeps its existing TEST-05 integration coverage.
  - Directory: backend/tests/integration/
- E2E tests: criterion 1 only (it needs the landing page in a browser), plus one edge-case spec with `/api/version` aborted through `page.route`. TEST-04's spec re-pointed to the backend's version.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the unreachable-backend edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the version the backend reports in the footer`, `renders the version fetched from the backend` | — |
| 2 | The version comes from a single declared source (amended: the backend's `GET /api/version`), never a string typed into the component | Unit | `returns the version the backend reports, from the default base URL`, `renders the version fetched from the backend` | verifying it needs no navigation or interaction: it is which value the client returns and the component renders, asserted against a mocked response no literal could match |
| 3 | When the version cannot be resolved, the footer renders without it rather than `undefined`, `null` or an empty gap | Unit | `renders only the app name when the version cannot be resolved`, `renders only the app name while the version is loading`, `returns null when the request fails`, `returns null when the response is not OK`, `returns null when the body has no usable version`, `returns null for the backend's unknown sentinel` | verifying it needs no navigation or interaction: it is a render branch and a client mapping; the browser edge-case spec `shows only the app name when the version endpoint is unreachable` repeats it once as the feature's edge case |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version fetched from the backend`, `renders only the app name when the version cannot be resolved` | the criterion itself names a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Open `/`, capture the page's own `/api/version` response, assert `app-footer` contains `Task Notes v{that version}` | Given the app and backend are running, When I open the landing page, Then the footer reads "Task Notes v" and the backend's version |
| 2 | Single declared source (backend) | covered at Unit, see Criterion coverage | Given frontend/package.json says 0.0.0 and the backend reports 0.1.0, When I open the landing page, Then the footer shows 0.1.0 |
| 3 | Unresolved version renders without it | covered at Unit, see Criterion coverage; edge-case spec aborts `/api/version` and asserts the footer text is exactly `Task Notes` | Given the backend is stopped, When I open the landing page, Then the footer reads exactly "Task Notes" |
| 4 | Component test covers both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run the AppFooter tests, Then they pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: from the repository root, `docker compose up --build` has started `db`, `backend` and `frontend`; the frontend log shows Vite listening on port 5183.
1. Open `http://localhost:8010/api/version` in a browser → the page shows `{"version":"0.1.0"}` (the backend's version; note the value).
2. Open `http://localhost:5183` → the landing page shows the title `Task Notes` and the note form.
3. Scroll to the bottom of the page → the footer reads `Task Notes v0.1.0`, the same version noted in step 1.

### Criterion 2: The version comes from a single declared source, never a string typed into the component
Prerequisites: as for Criterion 1.
1. Open `frontend/package.json` → its `version` field reads `0.0.0`.
2. Open `http://localhost:5183` and read the footer → it reads `Task Notes v0.1.0`, not `v0.0.0`, so the value comes from the backend and not from the frontend package.
3. Open `frontend/src/components/AppFooter.tsx` → it contains no version literal such as `0.1.0` and no import of `package.json`; the version comes from `fetchAppVersion` in `frontend/src/api/version.ts`.
4. In the browser's dev tools Network tab, reload `http://localhost:5183` → one `GET http://localhost:8010/api/version` request answers 200.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: the stack is running as for Criterion 1.
1. In a terminal at the repository root, run `docker compose stop backend` → the command reports the backend container stopped.
2. Reload `http://localhost:5183` → the page still renders its title and note form.
3. Read the footer → it reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap.
4. In dev tools, inspect the footer element → it is `<footer data-testid="app-footer">` with no `data-testid="app-footer-version"` child.
5. Run `docker compose start backend`, wait for it to start, and reload the page → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed test and the command exits 0.
2. Read the run's test list → it includes `renders the version fetched from the backend` (version present) and `renders only the app name when the version cannot be resolved` (version absent).
