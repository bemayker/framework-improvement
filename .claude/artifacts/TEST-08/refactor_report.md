# Refactor report: TEST-08

Result: 2 improvements applied (13 files examined)

Scope: the 13 files TEST-08 changed (see the handover manifest). Both review RECOMMENDED findings were applied; no self-directed findings.

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/helpers/backendVersion.ts | Backend URL read from a second, undocumented variable (PLAYWRIGHT_API_BASE_URL) while the frontend reads VITE_API_BASE_URL | Naming consistency | RECOMMENDED | Read process.env.VITE_API_BASE_URL with the same localhost:8010 default (applied) |
| 2 | e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md and .claude/artifacts/TEST-08/uat_script.md | Summary says Total steps 16, the script has 14 (3+4+3+1+3) | Naming consistency | RECOMMENDED | Set to 14 in both identical copies (applied) |

No source or test file was added.

Known improvements (not applied): OPTIONAL, frontend/src/components/LandingPage.test.tsx lines 6 and 14 write the version literal twice.
