# UAT Script: TEST-08 Footer shows the app version from the backend

## Prerequisites
- The stack is running: `docker compose up -d --build` from the repository root (frontend at http://localhost:5183, backend at http://localhost:8010).
- Dependencies installed for the frontend (`npm --prefix frontend install`) for the test steps.
- A browser with DevTools.

## Criterion 1: The footer renders the version string on the landing page
- [ ] 1.1 Open `http://localhost:5183/` in a browser. Expected: the landing page shows the heading "Task Notes", the note form, and a footer at the bottom.
- [ ] 1.2 Read the footer text. Expected: it reads exactly `Task Notes v0.1.0` (the `[project].version` in `backend/pyproject.toml`).

## Criterion 2: The version comes from a single declared source, the backend at runtime
- [ ] 2.1 Run `curl -s http://localhost:8010/api/version`. Expected: it prints `{"version":"0.1.0"}`.
- [ ] 2.2 Open `frontend/package.json`. Expected: its `version` field reads `0.0.0`.
- [ ] 2.3 Open `http://localhost:5183/`, open DevTools, Network, reload. Expected: one request to `http://localhost:8010/api/version` with status 200 is listed.
- [ ] 2.4 Read the footer. Expected: `Task Notes v0.1.0`, the backend's value from 2.1, not `0.0.0`.
- [ ] 2.5 Open `frontend/src/components/AppFooter.tsx`. Expected: it contains no version literal and no `package.json` import.

## Criterion 3: When the version cannot be resolved, the footer renders without it
- [ ] 3.1 Run `docker compose stop backend`. Expected: the backend container stops.
- [ ] 3.2 Reload `http://localhost:5183/`. Expected: the page still renders the heading and the note form.
- [ ] 3.3 Read the footer. Expected: exactly `Task Notes`: no `v`, no `unknown`, no `undefined`, no `null`, and no trailing space.
- [ ] 3.4 Run `docker compose start backend`, wait until `curl -s http://localhost:8010/api/version` prints `{"version":"0.1.0"}`, and reload the page. Expected: the footer reads `Task Notes v0.1.0` again.

## Criterion 4: A component test asserts both paths
- [ ] 4.1 Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx`. Expected: the run passes (no failed or errored test on its summary line, exit code 0), and the listed tests include `renders the version the backend reports` and `renders the app name alone when the version request fails`.

## Criterion 5: The footer shows the backend's version, not the frontend's own
- [ ] 5.1 Confirm `frontend/package.json` says `0.0.0` and `curl -s http://localhost:8010/api/version` prints `{"version":"0.1.0"}`. Expected: the two versions differ.
- [ ] 5.2 Open `http://localhost:5183/`. Expected: the footer reads `Task Notes v0.1.0`.
- [ ] 5.3 Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts`. Expected: the run passes (no failed or errored test, exit code 0).

## Criterion 6: The loading and failure states are decided and recorded
- [ ] 6.1 Open `http://localhost:5183/` with DevTools, Network, right-click the `version` request, Block request URL, then reload. Expected: the footer reads `Task Notes` with no version.
- [ ] 6.2 Remove the block, set throttling to "Slow 3G" and reload. Expected: the footer first reads `Task Notes`, then changes to `Task Notes v0.1.0` once the request completes.
- [ ] 6.3 Open the plan's `## Re-Plan Feedback` (`.claude/artifacts/TEST-08/plan.md`). Expected: the loading and failure decision is recorded there.

## Summary

| Criterion | Steps | Pass | Fail | Notes |
|---|---|---|---|---|
| 1 Footer renders the version | 1.1 to 1.2 | | | |
| 2 Single source, backend at runtime | 2.1 to 2.5 | | | |
| 3 Unresolvable version | 3.1 to 3.4 | | | |
| 4 Component test both paths | 4.1 | | | |
| 5 Backend version, not frontend's | 5.1 to 5.3 | | | |
| 6 Loading and failure states | 6.1 to 6.3 | | | |

Tester: ____________  Date: ____________  Overall result: [ ] Pass  [ ] Fail
