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
- Tracker thread (ClickUp 123k99cwybm, read in full on 2026-11-30: 61 comments over three pages, every `reply_count` 0): every comment starts with "mayker-dev:" (framework notes from earlier runs) and is ignored per the dispatch, so no `Comment (tracker)` line is carried. Actionable human comments: 0.
- Assumption (criterion 2, ambiguous): the version and the commit arrive in the same `GET /api/version` response, and the frontend has no build-time version of its own, so while that request is pending or after it fails there is no version to show. The footer then reads exactly `Task Notes`, which is TEST-08's existing pending and failure state, and it never shows `undefined`, `null`, `unknown` or an error. "The version alone" (`Task Notes v{version}`) is the case where the request succeeds but the commit is missing, not a string, blank, or the backend's `unknown` sentinel (TEST-09 returns `unknown` when `BUILD_COMMIT` is unset). Recorded as a scope decision, not a block. If a build-time version should stay visible while loading, that is a follow-up item.
- Assumption (criterion 1): TEST-09 already cuts the commit to 12 characters; the frontend client cuts it again to its first 7. It renders in parentheses after the version, in its own `data-testid="app-commit"` span: `Task Notes v0.1.0 (0123456)`.
- Merged since the last plan: n/a (fresh plan, no earlier TEST-10 plan on this base; base is main at 4bd9a928, which holds TEST-08 and TEST-09).

## Plan Overview
Frontend only. The version API client `frontend/src/api/version.ts` starts returning the commit next to the version (`{ version, commit }`, the commit already cut to 7 characters, or `null` when it is not usable), and `AppFooter` renders it after the version. No new component, route, endpoint or dependency. The existing pending and failure states stay exactly `Task Notes`. Because the client's return type changes from a string to an object, the two test files that mock it (`AppFooter.test.tsx`, `LandingPage.test.tsx`) update their mocked values, and TEST-08's E2E footer assertion is made to hold whether or not the stack was built with `BUILD_COMMIT`.

## Frontend Plan
- Components to create/modify:
  - `frontend/src/api/version.ts`: `VersionResponse` gains `commit: string`. New exported type `BackendVersion = { version: string; commit: string | null }`. `fetchBackendVersion()` returns `Promise<BackendVersion>`. The version rules are unchanged (non-OK response, missing, non-string, blank or `unknown` version throws). The commit is normalized: a string that is non-blank after trimming and is not `unknown` becomes its first 7 characters (`SHORT_COMMIT_LENGTH = 7`, `String.prototype.slice`); anything else becomes `null`. An unusable commit never throws, because the version is still worth showing.
  - `frontend/src/components/AppFooter.tsx`: state becomes `BackendVersion | null` (null still covers both loading and failure). Render `Task Notes`, then, when resolved, the existing `<span data-testid="app-version"> v{version}</span>`, then, only when `commit` is non-null, `<span data-testid="app-commit"> ({commit})</span>`. The `app-footer` and `app-version` test ids and the footer style stay as they are.
  - `frontend/src/components/LandingPage.tsx`: NOT modified.
- Routes: none.
- State management: local `useState` in `AppFooter`, as today.
- Design reference notes: AI freestyle (Design Reference mode NONE). The commit inherits the footer's existing style (0.875rem, #5f5f5f); no new style values.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version` (exists, from TEST-09; consumed, not changed)
- Request: none
- Response: `{"version": "0.1.0", "commit": "0123456789ab"}`; `commit` is at most 12 characters, and `"unknown"` when `BUILD_COMMIT` is unset or blank.
- Client contract (`fetchBackendVersion`): resolves `{ version: "0.1.0", commit: "0123456" }`, or `{ version: "0.1.0", commit: null }` for a missing, non-string, blank or `unknown` commit; rejects as today on a non-OK response or an unusable version.

## Technology Selection
- Commit shortening: chose `String.prototype.slice(0, 7)` (standard library) over any helper module or dependency, because one call covers it.
- HTTP call: reuses the existing `fetch` client in `frontend/src/api/version.ts` over a second client or a new request, because the commit arrives in the response the footer already fetches.
- No net-new component, module or dependency is introduced: the feature changes two existing modules and their tests.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-10_footer_build_commit.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-10/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/api/version.ts: return `{ version, commit }`, commit cut to 7 characters or null when unusable
- [A] frontend/src/api/version.test.ts: existing tests expect the object; new cases for the 7-character cut and the null commit
- [A] frontend/src/components/AppFooter.tsx: render the `app-commit` span after the version
- [A] frontend/src/components/AppFooter.test.tsx: success with commit, version-alone, pending and failure paths
- [A] frontend/src/components/LandingPage.test.tsx: mock value only, `fetchBackendVersion` resolves `{ version, commit }` instead of a string (no test added or removed)
- [D] e2e/tests/TEST-08_footer_app_version.spec.ts: footer text expectation derived from the response's commit, so it holds with or without `BUILD_COMMIT`

No dependency changes, so no lockfile is regenerated. `README.md` and `docs/DEVELOPMENT.md` need no edit: no project structure, run configuration, dependency or test infrastructure changes.

## Testing Strategy
- Unit tests: Vitest, co-located. `version.test.ts` covers the client's commit normalization; `AppFooter.test.tsx` covers the footer's success, version-alone, pending and failure renders with `fetchBackendVersion` mocked.
  - Directory: `frontend/src/` (co-located `*.test.ts(x)`, per project standards)
  - Naming: `{Module}.test.tsx`
- Integration tests: no backend change, so no integration test is warranted (TEST-09's `GET /api/version` integration tests already cover the endpoint).
  - Directory: backend/tests/integration/
- E2E tests: no new spec, since no criterion needs navigation or interaction to verify (see Criterion coverage). The existing `TEST-08_footer_app_version.spec.ts` success test is updated to expect `Task Notes v{version}` plus ` ({first 7 of commit})` when the response's commit is usable, so it is true on a stack built with or without `BUILD_COMMIT`. Its failure test is unchanged.
  - Directory: e2e/tests/
  - File: TEST-08_footer_app_version.spec.ts (modified)
- UAT scenarios: one per criterion plus the "unknown commit shows the version alone" edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | The footer shows the first 7 characters of the commit next to the version | Unit | `shows the first 7 characters of the build commit next to the version`, `returns the commit cut to its first 7 characters` | Verifying it needs no navigation or interaction: it is a render of a mocked response plus a client parsing rule, and the CI stack has no `BUILD_COMMIT` so a browser run would only see `unknown` |
| 2 | While pending or failed, the footer shows no `undefined` or error (version alone when the commit is unusable) | Unit | `shows only the app name while the version is loading`, `shows only the app name when the version request fails`, `shows the version alone when the backend reports no usable commit`, `returns a null commit when the commit is missing, blank or unknown` | Verifying it needs no navigation or interaction: pending and failure are mocked promise states of one component |
| 3 | A component test covers the success, pending and failure paths | Unit | `shows the first 7 characters of the build commit next to the version`, `shows only the app name while the version is loading`, `shows only the app name when the version request fails` | The criterion is itself a component-test requirement |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Footer shows the 7-character commit next to the version | covered at Unit, see Criterion coverage | Given the backend reports version 0.1.0 and commit 0123456789ab, When I open the landing page, Then the footer reads "Task Notes v0.1.0 (0123456)" |
| 2 | Pending or failed request never shows undefined or an error | covered at Unit, see Criterion coverage | Given the version request fails, When I open the landing page, Then the footer reads "Task Notes" |
| 3 | Component test covers success, pending and failure | covered at Unit, see Criterion coverage | Given the frontend test suite, When I run AppFooter.test.tsx, Then the run passes |

## Manual verification plan
### Criterion 1: The footer shows the first 7 characters of the commit next to the version
Prerequisites: Docker running; from the repository root, the stack rebuilt with a known commit: `BUILD_COMMIT=0123456789abcdef docker compose up -d --build`.
1. Open `http://localhost:8010/api/version` in a browser → the JSON reads `"commit": "0123456789ab"` and a `"version"` value (for example `0.1.0`).
2. Open `http://localhost:5183/` → the landing page shows the "Task Notes" heading, the note form and the note list.
3. Read the footer at the bottom of the page → it reads `Task Notes v0.1.0 (0123456)`, with the version from step 1 and exactly the 7 characters `0123456` in parentheses.
4. Rebuild without a commit: `docker compose up -d --build` with `BUILD_COMMIT` unset, then reload `http://localhost:5183/` → `/api/version` now returns `"commit": "unknown"` and the footer reads `Task Notes v0.1.0` with no parentheses and no `unknown`.

### Criterion 2: While the request is pending or when it fails, no undefined or error is shown
Prerequisites: the stack from criterion 1 running; Chrome or Edge with DevTools.
1. Open `http://localhost:5183/`, open DevTools → Network, set throttling to "Slow 3G", and reload → while the `/api/version` request is still pending the footer reads `Task Notes` only, with no `undefined`, `null` or error text.
2. In DevTools → Network, right-click the `version` request and choose "Block request URL", set throttling back to "No throttling", and reload → the request shows as blocked and the footer reads exactly `Task Notes`, with no error text.
3. Remove the block (DevTools → Network request blocking, untick the pattern), then stop the backend with `docker compose stop backend` and reload → the footer reads exactly `Task Notes`.
4. Start it again with `docker compose start backend` and reload → the footer shows the version again, as in criterion 1.

### Criterion 3: A component test covers the success, pending and failure paths
Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).
1. From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read the test titles in the output → they include `shows the first 7 characters of the build commit next to the version`, `shows only the app name while the version is loading` and `shows only the app name when the version request fails`.

## Scope changes

- 2026-11-30 Criterion 2 ("shows the version alone" while the request is pending or failed) is read as: the footer shows exactly "Task Notes" in those two states, and "Task Notes v{version}" with no commit when the request succeeds but the commit is missing, blank or "unknown"; touches frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx. Reason: version and commit arrive in the same GET /api/version response and the frontend has no build-time version, so no version exists to show before or without that response; a second version source is not asked for.
