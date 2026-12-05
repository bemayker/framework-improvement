# UAT script, TEST-10: Footer shows the build commit

The footer on the landing page shows the first 7 characters of the commit reported by `GET /api/version`, next to the version. Each block is executed in a browser against a locally running stack.

## Prerequisites

- Repository checked out at branch `feature/TEST-10-footer-build-commit`.
- `uv` installed; Postgres running per `CLAUDE.md` Backing Services; port 8010 free.
- Frontend dependencies installed (`npm --prefix frontend install`) and the frontend dev server running on http://localhost:5183.
- A real stack reports commit `unknown` unless `BUILD_COMMIT` is set when the backend starts (and at build time for docker compose, which passes `${BUILD_COMMIT:-}`). Every step below that needs a commit sets it explicitly.

## Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version

- [ ] 1.1 In a terminal start the backend with a known commit: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010`. Expected: the log shows `Uvicorn running on http://127.0.0.1:8010`.
- [ ] 1.2 In a second terminal run `curl -s http://localhost:8010/api/version`. Expected: the body shows `"commit":"0123456789ab"` and a `version` such as `0.1.0`.
- [ ] 1.3 Open http://localhost:5183/ in a browser and scroll to the footer. Expected: it reads `Task Notes v0.1.0 (0123456)`: exactly 7 commit characters, in brackets, directly after the version.

## Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

Prerequisites: as Criterion 1.

- [ ] 2.1 Stop the backend (Ctrl+C) and start it with no commit: `BUILD_COMMIT= uv run --directory backend uvicorn app.main:create_app --factory --port 8010`; reload http://localhost:5183/. Expected: the footer reads `Task Notes v0.1.0` with no brackets and no `unknown`.
- [ ] 2.2 Stop the backend entirely and reload http://localhost:5183/. Expected: the footer reads `Task Notes` only: no version, no commit, no `undefined`, no error text.
- [ ] 2.3 Restart the backend as in step 1.1, open browser DevTools, Network tab, set throttling to `Slow 3G`, and reload. Expected: while `/api/version` is still loading the footer reads `Task Notes` with no `undefined`; once it completes it reads `Task Notes v0.1.0 (0123456)`.

## Criterion 3: A component test covers the success, pending and failure paths

Prerequisites: frontend dependencies installed (`npm --prefix frontend install`).

- [ ] 3.1 Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts`. Expected: the run passes: its summary line reports no failed or errored test and the command exits 0.
- [ ] 3.2 Open `frontend/src/components/AppFooter.test.tsx`. Expected: it contains the tests `renders the first 7 characters of the backend commit next to the version`, `renders no commit while the version request is pending` and `renders no commit and no undefined text when the version request fails`.

## Summary

| Criterion | Steps | Result (pass/fail) | Notes |
|---|---|---|---|
| 1. Footer shows the 7-character commit next to the version | 1.1 to 1.3 | | |
| 2. Pending or failure shows the version alone | 2.1 to 2.3 | | |
| 3. Component test covers success, pending, failure | 3.1 to 3.2 | | |

Overall: [ ] PASS  [ ] FAIL
