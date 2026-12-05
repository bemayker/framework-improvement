# Refactor report: TEST-08

Result: 3 improvements applied (14 files examined)

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/tests/TEST-08_footer_app_version.spec.ts | Review finding 1: failure-path assertions already hold at first render, so the test passes before the aborted request is handled | Review input (test validity) | RECOMMENDED | Register `waitForEvent("requestfailed")` for /api/version before goto, await it after, then assert. Applied. |
| 2 | e2e/uat/scenarios/TEST-08_footer_app_version.feature, e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md, .claude/artifacts/TEST-08/uat_script.md | Review finding 2: "exactly one request" is false under React.StrictMode in the Vite dev server | Review input (UAT accuracy) | RECOMMENDED | Reworded to "a GET http://localhost:8010/api/version request answered with status 200 and {"version":"0.1.0"}", no count. Applied. |
| 3 | e2e/uat/scripts/TEST-04_page_footer_uat_script.md, e2e/uat/scenarios/TEST-04_page_footer.feature | Review finding 3: ports 5173/8000 mixed with 5183/8010 | Review input (naming consistency) | RECOMMENDED | 5173 to 5183 (script lines 8, 17, 23; feature lines 8, 12). The 8000 on script line 8 became 8010. Applied. |

## Verify by running (finding 2)

`grep -nE "npm run (dev|preview)|vite( |$)|command:" docker-compose.yml frontend/Dockerfile` returned no match in docker-compose.yml and nothing with the exact pattern in frontend/Dockerfile for `vite`. A wider grep showed `frontend/Dockerfile:13: CMD ["npm", "run", "dev", "--", "--host"]` and `EXPOSE 5183`. The frontend is therefore served by the Vite dev server, where React.StrictMode runs effects twice, so the suspicion holds and the count-free wording was the right fix. No code changed.

## Tests

- `npm --prefix frontend test`: 6 files, 33 tests passed.
- E2E local run: not run by this gate (the changes to the E2E spec are test-only; see return payload).

## Files created

None.
