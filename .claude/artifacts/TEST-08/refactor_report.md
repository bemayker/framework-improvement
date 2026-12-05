# Refactor report: TEST-08

Result: 1 improvements applied (7 files examined)

Files examined: AppFooter.tsx, version.ts, baseUrl.ts, notes.ts, backendVersion.ts, TEST-04_page_footer.feature, TEST-04_page_footer_uat_script.md.

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/uat/scenarios/TEST-04_page_footer.feature, e2e/uat/scripts/TEST-04_page_footer_uat_script.md | UAT artifacts name ports 5173 and 8000; the app serves 5183 and 8010 (docker-compose.yml, vite.config.ts, CLAUDE.md Base URL). Review RECOMMENDED finding, mandatory input. | Naming consistency | RECOMMENDED | Applied: 5173 to 5183, 8000 to 8010 |

No findings in the TypeScript sources: a single base URL source (baseUrl.ts), one client per endpoint, no dead code, no complexity issues. No file was created.

Not applied: the two OPTIONAL review findings, which go to the PR's known improvements.
