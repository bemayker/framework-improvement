# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites
- Docker running; from the repo root, start the stack with a known commit: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build`.
- Frontend at `http://localhost:5183/`, backend at `http://localhost:8010/`.
- For Criterion 3: frontend dependencies installed (`npm --prefix frontend install`).

## Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version TEST-08 added.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open `http://localhost:8010/api/version` in the browser. | The JSON shows `"version": "0.1.0"` and `"commit": "0123456789ab"`. | [ ] | [ ] |
| 1.2 | Open `http://localhost:5183/`. | The landing page with the `Task Notes` title loads. | [ ] | [ ] |
| 1.3 | Scroll to the footer at the bottom of the page. | It reads exactly `Task Notes v0.1.0 (0123456)`: the version, a space, then the first 7 characters of the commit in parentheses, and not the 12-character `0123456789ab`. | [ ] | [ ] |

## Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error.
Prerequisite: the stack from Criterion 1 is running.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `docker compose stop backend`, then reload `http://localhost:5183/`. | The footer reads exactly `Task Notes`, with no `v`, no parentheses, and no `undefined`, `null`, `unknown` or error text. | [ ] | [ ] |
| 2.2 | Open the browser DevTools Network tab, set throttling to `Slow 3G`, run `docker compose start backend`, and reload `http://localhost:5183/`. | While the `/api/version` request is still pending the footer reads `Task Notes`; once it completes it reads `Task Notes v0.1.0 (0123456)`. | [ ] | [ ] |
| 2.3 | Restart the stack without a commit: `docker compose down`, then `docker compose up -d --build` with BUILD_COMMIT unset, and reload `http://localhost:5183/`. | The footer reads `Task Notes v0.1.0`, with no `(unknown)` suffix. | [ ] | [ ] |

## Criterion 3: A component test covers the success, pending and failure paths.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx`. | The run passes: its summary line reports no failed or errored test and the command exits 0. | [ ] | [ ] |
| 3.2 | Read the test titles in the output. | It lists `renders the first 7 characters of the commit next to the version`, `renders the app name alone while the build request is pending` and `renders the app name alone when the build request fails`. | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Footer shows 7-character commit next to version | 1.1 to 1.3 | | |
| 2. Pending or failed request shows no commit or error | 2.1 to 2.3 | | |
| 3. Component test covers success, pending and failure | 3.1 to 3.2 | | |

Tester: ____________  Date: ____________  Overall result: [ ] Pass  [ ] Fail
