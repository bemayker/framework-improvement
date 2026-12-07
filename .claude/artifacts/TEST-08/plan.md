# Implementation Plan, TEST-08: Footer shows the app version

## Feature
> A small frontend feature for the autonomous `/deliver` run (Arm E of measured run 2). Touches no backend file, so it is genuinely parallel with TEST-07 and is the item that makes the dependency graph's parallel path observable rather than theoretical.
>
> **What:** The landing page footer shows the application version, so anyone looking at a running instance can tell which build they are on.
>
> **Acceptance criteria:** (1) The footer renders the version string on the landing page. (2) The version comes from a single declared source (the frontend package metadata or a build-time variable), never a string typed into the component. (3) When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap. (4) A component test asserts both paths: version present, and version absent.
>
> **Notes:** Frontend only, under `frontend/src/`. It modifies `LandingPage.tsx`, which TEST-04 also touched; TEST-04 is complete, so there is no live conflict.

## Acceptance Criteria
- [ ] 1. The footer renders the version string on the landing page.
- [ ] 2. The version comes from a single declared source, never a string typed into the component. **Amended by tracker comment:** that source is the backend's version, fetched by the footer at runtime from `GET /api/version`, not `frontend/package.json` at build time; a frontend rebuilt against an older backend shows the backend's version, not its own.
- [ ] 3. When the version cannot be resolved, the footer renders without it rather than showing `undefined`, `null` or an empty gap. **Extended by tracker comment:** this covers both the loading state (before the fetch resolves) and the failure state (`/api/version` unreachable or erroring), and the choice is recorded below rather than defaulted.
- [ ] 4. A component test asserts both paths: version present, and version absent.
- [ ] 5. (Added by tracker comment.) `GET /api/version` returns the backend's version.

## Re-Plan Feedback
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 ... Code revert pending: the operator reverts a9695cc (with 8794a99 and ffbfc12) ... Do not run /deliver against this item until that revert has merged." → Addressed by: verified against current main (plan base 9e3cd03). TEST-08's earlier code is **absent**: commit bfcaf58f ("reset Arm E code to reset-base-r2") removed `frontend/src/api/client.ts`, `frontend/src/api/version.ts`, `frontend/src/api/version.test.ts`, `e2e/tests/TEST-08_footer_app_version.spec.ts` and the TEST-08 UAT files, and restored `AppFooter.tsx` to TEST-04's form (it imports `version` from `frontend/package.json`) and `e2e/tests/TEST-04_page_footer.spec.ts` to TEST-04's package.json assertion. The revert precondition is therefore met on this base; this plan is a normal first plan, not a delta.
- Comment (tracker): "Correction to the description ... The version must come from the backend at runtime, not from package.json at build time. Add a GET /api/version endpoint ... have the footer fetch it." → Addressed by: criterion 2 amended and criterion 5 added. **This is a backend dependency on what the description frames as a frontend-only item, stated here on purpose:** the backend half is `GET /api/version`, which **already exists on main** (TEST-05: `backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`, registered in `backend/app/main.py`, covered by `backend/tests/integration/test_version_integration.py`), returning `{"version": "<backend/pyproject.toml [project].version>"}`. Adding it again would duplicate TEST-05, so the File Manifest carries **no backend file** and the Backend Plan says so; the item's backend coverage is TEST-05's existing integration test, named in Criterion coverage row 5. The description's "Touches no backend file" stays literally true for the diff, but the item now **depends at runtime** on the backend being up, which it did not before.
- Comment (tracker): "The footer now has a loading state and a failure state. Decide and record what it shows ..." → Addressed by, decision recorded: **in both states the footer renders the app name alone, `Task Notes`, with no version, no `v` prefix, no placeholder and no trailing gap.** It is neither blank (the footer element and the app name are always present) nor `unknown`. Failure covers: network error, non-2xx response, a body without a non-empty string `version`, and the backend's own `unknown` sentinel (`version_service.UNKNOWN_VERSION`, returned when package metadata is not installed), which the client maps to "no version". Reason: criterion 3 asks for "renders without it", and a footer reading `Task Notes vunknown` is a version-shaped string that tells the reader nothing true about the build. No retry and no polling: one fetch on mount, matching how `notes.ts` already talks to the same backend.
- Comment (tracker), "A frontend rebuilt against an older backend must show the backend's version, not its own." → Addressed by: `AppFooter` no longer imports `frontend/package.json`; the component test asserts the rendered version equals the mocked backend value and differs from the package.json value.

## Plan Overview
Frontend-only diff that rewires the existing TEST-04 footer from a build-time `package.json` import to a runtime fetch of the backend's existing `GET /api/version`. Adds a typed version client next to the notes client, extracts the API base URL the two clients share into one module (so the `http://localhost:8010` default stays one value in one place), and gives `AppFooter` a loading and a failure state that both render the app name without a version. `LandingPage.tsx` itself is **not** modified (the footer owns its fetch), which keeps it out of BUG-04's way; `LandingPage.test.tsx` is, because it asserts the footer's version. TEST-04's E2E spec is updated because its assertion (footer shows the frontend package version `0.0.0`) becomes false by design.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/client.ts` (new): exports `API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8010"`, moved verbatim from `notes.ts`.
  - `frontend/src/api/notes.ts` (modify): import `API_BASE_URL` from `./client` instead of defining it; behaviour unchanged, `notes.test.ts` passes unchanged (its env-override test re-imports `./notes` after `vi.resetModules()`, which re-evaluates `./client`).
  - `frontend/src/api/version.ts` (new): `getBackendVersion(): Promise<string | null>` with JSDoc. `fetch(`${API_BASE_URL}/api/version`)`; non-OK → throw `Loading the version failed: {status} {statusText}` (same shape as `notes.ts`); body without a string `version` → throw `Unexpected version response`; trimmed empty string or the literal `unknown` → return `null`; otherwise the string. Exported constant `UNRESOLVED_BACKEND_VERSION = "unknown"` names the backend sentinel.
  - `frontend/src/components/AppFooter.tsx` (modify): drop the `package.json` import; `useState<string | null>(null)` plus a `useEffect` that calls `getBackendVersion()` once on mount, sets the value on success, leaves `null` on rejection, and ignores the result after unmount (same `isMounted` guard as `LandingPage`). Render `Task Notes` always, and ` v{version}` only when `version` is a non-null string, inside a `<span data-testid="app-version">` so tests can assert its absence. Keep `data-testid="app-footer"`, the `<footer>` element (contentinfo landmark) and `footerStyle` unchanged.
- Routes: none (landing page `/` only).
- State management: local component state in `AppFooter`; no context, no store.
- Design reference notes: AI freestyle (Design Reference mode NONE). Keep TEST-04's existing footer style unchanged: 0.875rem, color #5f5f5f, margin-top 1.5rem; the version span inherits it.

## Backend Plan
No backend changes required. `GET /api/version` already exists on main from TEST-05 and returns the backend's version from `backend/pyproject.toml` metadata (sentinel `unknown` when metadata is not installed); the tracker comment's endpoint request is satisfied by it, and it is reused as is (see Re-Plan Feedback). CORS already admits the frontend origin (`CORS_ORIGINS` default `http://localhost:5183` in docker-compose.yml), as the notes client relies on.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (backend, existing since TEST-05; frontend calls `${API_BASE_URL}/api/version`)
- Request: no body, no parameters
- Response: 200, `{"version": "0.1.0"}` (the value is `backend/pyproject.toml` `[project].version`; `{"version": "unknown"}` when package metadata is unavailable, which the frontend treats as unresolved)

## Technology Selection
- Version HTTP call: chose the native `fetch` (as `notes.ts` already uses) over adding axios or a data-fetching library, because one GET needs nothing more.
- Loading and failure state: chose React `useState` plus `useEffect` (installed) over a query/cache library, because a single fetch on mount has no caching or refetch need.
- Shared API base URL module `client.ts`: a plain exported constant, no library; no stdlib or platform feature replaces it, it exists to keep one value in one source.
- E2E expected value: chose reading `backend/pyproject.toml` with `node:fs` and one regular expression over adding a TOML parser dependency, because only one key is read.

## File Manifest
### New files
- [A] frontend/src/api/client.ts: single source of `API_BASE_URL` shared by the notes and version clients
- [A] frontend/src/api/version.ts: typed client for `GET /api/version`, mapping the `unknown` sentinel and empty values to null
- [A] frontend/src/api/version.test.ts: unit tests for the version client (stubbed `fetch`)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: E2E spec, backend version visible in the footer, and app name alone when `/api/version` is aborted
- [G] e2e/uat/scenarios/TEST-08_footer_app_version.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-08/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/notes.ts: import `API_BASE_URL` from `./client` instead of defining it locally
- [A] frontend/src/components/AppFooter.tsx: fetch the backend version at runtime; app name alone while loading and on failure
- [A] frontend/src/components/AppFooter.test.tsx: mock `../api/version`; assert version present, pending, failed and sentinel paths
- [A] frontend/src/components/LandingPage.test.tsx: mock `../api/version`; footer assertion uses the mocked backend version instead of `package.json`
- [D] e2e/tests/TEST-04_page_footer.spec.ts: expected version read from `backend/pyproject.toml` instead of `frontend/package.json`, since the footer now shows the backend version

No dependency is added or changed, so no lockfile changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test infrastructure changes.

## Testing Strategy
- Unit tests: version client (`frontend/src/api/version.test.ts`, `fetch` stubbed as in `notes.test.ts`) and `AppFooter` component (`AppFooter.test.tsx`, `../api/version` mocked); `LandingPage.test.tsx` updated to mock the version client.
  - Directory: `frontend/src/` colocated `*.test.ts(x)` (Vitest; the backend unit directory `backend/tests/unit/` is not touched)
  - Naming: `{Module}.test.ts(x)`
- Integration tests: no new backend code, so none added; the endpoint's existing integration test from TEST-05 covers criterion 5.
  - Directory: backend/tests/integration/
- E2E tests: footer shows the real backend's version on `/`; edge case, footer shows the app name alone when `/api/version` is aborted with `page.route`; TEST-04 spec updated to the backend version.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts
- UAT scenarios: version visible, version unavailable (backend stopped), version not taken from the frontend package.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer renders the version string on the landing page | E2E | `shows the backend version from GET /api/version in the footer` | — |
| 2 | The version comes from the backend at runtime via GET /api/version, not package.json | Unit | `renders the version the backend reports, not the frontend package version`, `returns the version the backend reports from the default base URL` | verifying it needs no navigation or interaction: it is which source the component and client read, asserted with a mocked backend value that differs from package.json |
| 3 | When the version cannot be resolved (loading or failure), the footer renders without it | Unit | `renders only the app name while the version request is pending`, `renders only the app name when the version request fails`, `renders only the app name when the backend reports the unknown sentinel`, `throws with the status and reason when the response is not OK` | verifying it needs no navigation or interaction: it is component state rendering, driven deterministically by a mocked client |
| 4 | A component test asserts both paths: version present, and version absent | Unit | `renders the version the backend reports, not the frontend package version`, `renders only the app name when the version request fails` | the criterion is itself a component test |
| 5 | GET /api/version returns the backend's version | Integration | `test_get_version_returns_200_with_version_from_pyproject` | verifying it needs no navigation or interaction: it is a router behaviour (existing TEST-05 test, reused) |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer renders the version | Go to `/`, expect `app-footer` to contain `Task Notes v` plus the `backend/pyproject.toml` version | Given the stack is running, When I open the landing page, Then the footer reads "Task Notes v0.1.0" |
| 2 | Version from the backend at runtime | covered at Unit, see Criterion coverage | Given the backend reports 0.1.0 and the frontend package says 0.0.0, When I open the page, Then the footer shows 0.1.0 |
| 3 | Footer without version when unresolved | covered at Unit, see Criterion coverage; edge-case spec aborts `/api/version` and expects `app-version` absent and the footer to read exactly `Task Notes` | Given the backend is stopped, When I open the page, Then the footer reads "Task Notes" with no version and no "unknown" |
| 4 | Component test, both paths | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run AppFooter.test.tsx, Then it passes |
| 5 | GET /api/version returns the backend version | covered at Integration, see Criterion coverage | Given the backend is running, When I request /api/version, Then the body carries the pyproject version |

## Manual verification plan
### Criterion 1: The footer renders the version string on the landing page
Prerequisites: stack started from the repo root with `docker compose up -d --build`; backend on http://localhost:8010, frontend on http://localhost:5183; `backend/pyproject.toml` has `version = "0.1.0"`.
1. Open http://localhost:5183/ in a browser → the landing page shows the heading "Task Notes" and the note form.
2. Scroll to the bottom of the page → the footer reads exactly `Task Notes v0.1.0`.

### Criterion 2: The version comes from the backend at runtime, not from package.json
Prerequisites: stack running as for criterion 1; `frontend/package.json` has `"version": "0.0.0"`.
1. Open http://localhost:8010/api/version → the browser shows `{"version":"0.1.0"}`.
2. Open http://localhost:5183/ → the footer reads `Task Notes v0.1.0`, not `Task Notes v0.0.0`.
3. Open the browser developer tools Network tab and reload http://localhost:5183/ → one request to `http://localhost:8010/api/version` with status 200 is listed.

### Criterion 3: When the version cannot be resolved, the footer renders without it
Prerequisites: stack running as for criterion 1.
1. Run `docker compose stop backend` from the repo root → the command reports the backend container stopped.
2. Reload http://localhost:5183/ → the footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing space or gap; the heading and note form still render.
3. Run `docker compose start backend`, wait until http://localhost:8010/api/version answers, then reload http://localhost:5183/ → the footer reads `Task Notes v0.1.0` again.

### Criterion 4: A component test asserts both paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).
1. Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` from the repo root → the run passes: no failed or errored test on the summary line, exit code 0.
2. Open `frontend/src/components/AppFooter.test.tsx` → it contains the tests `renders the version the backend reports, not the frontend package version` and `renders only the app name when the version request fails`.

### Criterion 5: GET /api/version returns the backend's version
Not a UI behaviour; observable check instead.
1. Run `curl -s http://localhost:8010/api/version` with the stack running → it prints `{"version":"0.1.0"}`.
2. Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` with the database from Backing Services available → the run passes: no failed or errored test on the summary line, exit code 0.
