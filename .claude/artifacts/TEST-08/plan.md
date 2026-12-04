# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What:** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Acceptance criteria:**
> 1. The footer renders the version string on the landing page.
> 2. The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component.
> 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
> 4. A component test asserts both paths: version present, and version absent.
>
> **Notes:** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, never a string typed into the component. Per the tracker correction comment (below), that single source is the backend's `GET /api/version`, read at runtime, not the frontend package metadata.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap.
- [ ] 4. A component test asserts both paths: version present, and version absent.

## Re-Plan Feedback
The item's thread holds 74 comments (read on three pages of 25, 25 and 24). 72 start with `mayker-dev:` (bot PR-opened notes from earlier runs) and are ignored as instructed. The 2 human comments, newest first:

- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #25, squash a9695cc on main). It is one of the two Arm E items again because playbook Section 4 step 3 requires the same items both times. Code revert pending: the operator reverts a9695cc (with 8794a99 and ffbfc12) on the sandbox main in one chore/* PR before the run. Do not run /deliver against this item until that revert has merged. Note for the revert: TEST-08 changed LandingPage.tsx, which TEST-04 also touched; reverting restores TEST-04's footer assertion as it was." → Addressed by: not acted on as a scope change, because it is an operator state note, not a requirement. Its precondition is verified on the plan base (9c18fc97): `frontend/src/components/AppFooter.tsx` still imports `version` from `frontend/package.json` and TEST-04's footer assertions read package.json, so the earlier TEST-08 code is absent from main and this plan starts from TEST-04's footer.
- Comment (tracker): "Correction to the description before this gets built. The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint that returns the backend's version, and have the footer fetch it. A frontend rebuilt against an older backend must show the backend's version, not its own. This matters because the two can diverge in exactly the situation where knowing the version is useful: a partial deploy. A footer that reports the frontend bundle's version tells you nothing about which API you are actually talking to, which is the question anyone reads a version string to answer. Two consequences I want handled explicitly rather than assumed: The footer now has a loading state and a failure state. Decide and record what it shows before the fetch resolves and what it shows if /api/version is unreachable. A blank footer and a footer reading unknown are different answers and I want the choice recorded, not defaulted. This adds a backend change to what the description frames as a frontend-only item. Say so in the plan rather than letting it appear in the file manifest without comment." → Addressed by: this comment overrides the description and criterion 2's "frontend package metadata or a build-time variable". The footer fetches `GET /api/version` at runtime through a new client module `frontend/src/api/version.ts` and shows the backend's version, never package.json's. The two consequences, decided and recorded:
  - Loading state: the footer reads exactly `Task Notes` (no version element in the DOM) until the request settles. Chosen over a "loading" word because the request settles in milliseconds and a word would flash, and because rendering nothing version-shaped guarantees `undefined` or `null` can never appear.
  - Failure state: when `/api/version` is unreachable, answers non-OK, returns a body whose `version` is not a non-blank string, or returns the backend's own sentinel `unknown` (backend/app/services/version_service.py `UNKNOWN_VERSION`), the footer reads exactly `Task Notes`, the same as loading, with no version element. A blank footer was rejected because it loses the app name; a footer reading `unknown` was rejected because criterion 3 says the footer renders without the version when it cannot be resolved, and the sentinel is the backend saying exactly that.
  - Backend change, stated explicitly as asked: the comment asks to add `GET /api/version`, but that endpoint already exists on main (TEST-05: `backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`, registered in `backend/app/main.py`, returning the backend's `[project].version` from installed metadata, currently `0.1.0`). Adding it again would register a duplicate route, so **no backend file changes** in this item; it stays frontend-only with a runtime dependency on TEST-05's endpoint (TEST-05 is already a declared dependency in feature_map.md). CORS already allows `GET` from the frontend origin (`backend/app/main.py`, `CORS_ORIGINS` default `http://localhost:5183`).
  - Knock-on, handled explicitly: TEST-04's component test, E2E spec, Gherkin scenario and UAT script assert the footer shows `frontend/package.json`'s version; that becomes false by design, so they are re-pointed to the backend's version (File Manifest).
- Assumption (no comment covers it): no client-side request timeout is added, matching the existing `frontend/src/api/notes.ts` client. A stalled request leaves the footer in the loading state, which reads the same as failure (`Task Notes`), so a stall shows no broken text.
- Assumption: `LandingPage.tsx` is not modified, despite the description's note. The footer owns its own fetch, so the landing page keeps rendering `<AppFooter />` unchanged; only its test changes (it must stub the version client). This also narrows the overlap with BUG-04 and TEST-10, which edit `LandingPage.tsx`.

## Plan Overview
Frontend only. Add a typed client `frontend/src/api/version.ts` exposing `fetchVersion(): Promise<string | null>` that calls `GET {VITE_API_BASE_URL or http://localhost:8010}/api/version` and resolves to the version string, or `null` for every unresolvable outcome (network error, non-OK status, body without a non-blank string `version`, the backend's `unknown` sentinel); it never throws. `AppFooter` drops its `package.json` import, calls `fetchVersion` once on mount, and renders `Task Notes` followed by ` v{version}` in a `data-testid="app-version"` span only when a version resolved. Tests: client unit tests, footer component tests for both paths (criterion 4), LandingPage test re-stubbed, one new E2E spec, and TEST-04's E2E, Gherkin and UAT artifacts re-pointed to the backend version.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts` (new): `fetchVersion()`, same base-URL resolution as `frontend/src/api/notes.ts` (`import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`), response type `{ version: string }`, returns `string | null`, catches every failure.
  - `frontend/src/components/AppFooter.tsx` (modify): remove `import { version } from "../../package.json"`; `useState<string | null>(null)` plus `useEffect` calling `fetchVersion()` with an `isMounted` guard (the pattern `LandingPage.tsx` already uses); render `<footer data-testid="app-footer">Task Notes{version !== null && <span data-testid="app-version"> v{version}</span>}</footer>`. The `contentinfo` role, the `app-footer` test id and `footerStyle` are unchanged.
  - `frontend/src/components/LandingPage.tsx`: unchanged (see Re-Plan Feedback).
- Routes: none.
- State management: local component state in `AppFooter` (one `string | null`).
- Design reference notes: AI freestyle (Design Reference mode NONE). The footer keeps TEST-04's existing values unchanged: font-size 0.875rem, color #5f5f5f, margin-top 1.5rem; resolved text `Task Notes v0.1.0`; loading and failure text `Task Notes`.

## Backend Plan
No backend changes required. The tracker correction asks for `GET /api/version`; TEST-05 already ships it on main (`backend/app/routers/version.py`), so this item consumes it and adds nothing (Re-Plan Feedback).

## API Integration Plan
No external API integration. The footer consumes this project's own backend endpoint through `frontend/src/api/version.ts`.

## API Contract
- Method: GET
- URL: `/api/version` (existing, TEST-05)
- Request: no body, no parameters
- Response: 200 with `{"version": "0.1.0"}`; the backend answers `{"version": "unknown"}` when its distribution metadata is missing. The client maps `"unknown"`, a blank or non-string `version`, a non-OK status and a network error to `null`.

## Technology Selection
- `frontend/src/api/version.ts` HTTP call: chose the platform `fetch` (already used by `frontend/src/api/notes.ts`) over adding a client library such as axios, because one GET needs nothing fetch lacks.
- Footer data loading: chose React's built-in `useState` and `useEffect` over a data-fetching dependency (React Query, SWR), because one request on mount with no caching or refetch need is a few lines.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [A] frontend/src/api/version.ts: typed client for GET /api/version returning the backend version or null
- [A] frontend/src/api/version.test.ts: unit tests for fetchVersion (resolved, non-OK, rejected, unusable body, unknown sentinel, base URL)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: E2E specs for the backend version in the footer and the unreachable-endpoint edge case
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios per acceptance criterion plus an edge case
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3

### Modified files
- [A] frontend/src/components/AppFooter.tsx: drop the package.json import; fetch the version on mount; render the version span only when resolved
- [A] frontend/src/components/AppFooter.test.tsx: replace the package.json assertion with tests for version present, loading, failure, blank and unknown sentinel
- [A] frontend/src/components/LandingPage.test.tsx: mock ../api/version and assert the footer shows the mocked backend version instead of package.json's
- [D] e2e/tests/TEST-04_page_footer.spec.ts: read the expected version from GET /api/version instead of frontend/package.json
- [G] e2e/uat/scenarios/TEST-04_page_footer.feature: the version step compares against GET /api/version instead of frontend/package.json
- [G] e2e/uat/scripts/TEST-04_page_footer_uat_script.md: the version step compares against GET /api/version; ports corrected to 5183 and 8010

No dependency is added or changed, so no lockfile is regenerated. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `fetchVersion` in `frontend/src/api/version.test.ts` with `fetch` stubbed (the pattern of `frontend/src/api/notes.test.ts`); `AppFooter` in `frontend/src/components/AppFooter.test.tsx` with `../api/version` mocked; `LandingPage.test.tsx` mocks `../api/version` too.
  - Directory: frontend tests sit beside their module under `frontend/src/` (project-standards.md Layout), run by Vitest
  - Naming: `{Module}.test.tsx` / `{module}.test.ts`
- Integration tests: not warranted. No backend code, repository or router changes (TEST-05's `/api/version` router already has its own integration coverage).
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: the footer shows the backend's version on the landing page against the running stack; edge case: with `**/api/version` aborted via `page.route`, the footer reads exactly `Task Notes`. TEST-04's spec reads its expected version from `GET /api/version` (and fails loudly if that returns `unknown`).
  - Directory: e2e/tests/
  - File: e2e/tests/TEST-08_footer_app_version.spec.ts
- UAT scenarios: one scenario per criterion plus the unreachable-backend edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version in the landing page footer` | — |
| 2 | The version comes from a single declared source (the backend's GET /api/version), never a string typed into the component | Unit | `requests GET /api/version from the default base URL`, `renders the backend version once GET /api/version resolves` | verifying it needs no navigation or interaction: it is which URL the client calls and that the rendered value is the one the client returned |
| 3 | When the version cannot be resolved, the footer renders without it, never `undefined`, `null` or an empty gap | Unit | `renders only the app name when the version request fails`, `renders only the app name when the backend reports the unknown sentinel`, `renders only the app name while the version is loading`, `returns null when the response is not OK`, `returns null when the request rejects`, `returns null when the body has no usable version` | verifying it needs no navigation or interaction: it is the footer's rendering for a null version and the client's mapping of failures to null |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the backend version once GET /api/version resolves`, `renders only the app name when the version request fails` | the criterion itself names a component test |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version on the landing page | Read the expected version with `request.get` on the API's `/api/version`, open `/`, assert `app-footer` contains `Task Notes v{version}` and `app-version` is visible | Given the stack is running, When I open the landing page, Then the footer reads "Task Notes v0.1.0" |
| 2 | Single declared source | covered at Unit, see Criterion coverage | Given frontend/package.json says 0.0.0 and the backend reports 0.1.0, When I open the page, Then the footer shows 0.1.0 |
| 3 | Unresolvable version renders without it | covered at Unit, see Criterion coverage; plus the E2E edge spec `shows only the app name when the version endpoint is unreachable` | Given the backend is stopped, When I reload the page, Then the footer reads exactly "Task Notes" |
| 4 | Component test for both paths | covered at Unit, see Criterion coverage | Given the frontend tests, When I run the AppFooter tests, Then they pass |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: Docker running; from the repository root `docker compose up --build`, with the db, backend (port 8010) and frontend (port 5183) services started.
1. Open `http://localhost:5183` in a browser → the landing page shows the "Task Notes" heading, the note form and, at the bottom, the footer.
2. Read the footer → it reads exactly `Task Notes v0.1.0`.
3. Open `http://localhost:8010/api/version` in a second tab → the body is `{"version":"0.1.0"}`, the same version the footer shows.

### Criterion 2: The version comes from a single declared source, never a string typed into the component
Prerequisites: as Criterion 1, stack running.
1. Open `frontend/package.json` → its `version` field reads `0.0.0`.
2. Open `backend/pyproject.toml` → its `[project]` `version` reads `0.1.0`.
3. Reload `http://localhost:5183` → the footer reads `Task Notes v0.1.0`, the backend's version, not `0.0.0`.
4. Open `frontend/src/components/AppFooter.tsx` → it imports nothing from `package.json` and contains no literal version string; the version comes only from `fetchVersion` in `frontend/src/api/version.ts`.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: as Criterion 1, stack running.
1. Run `docker compose stop backend` from the repository root → the backend container stops.
2. Reload `http://localhost:5183` → the footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing space or gap.
3. In browser dev tools, inspect the footer → the `<footer data-testid="app-footer">` element has no child with `data-testid="app-version"`.
4. Run `docker compose start backend`, wait a few seconds, then reload the page → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` → the run passes: its summary line reports no failed test and the command exits 0.
2. Read the test titles in the output → they include `renders the backend version once GET /api/version resolves` (version present) and `renders only the app name when the version request fails` (version absent).
