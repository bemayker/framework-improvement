# Refactor report: TEST-08

Files examined: 9 (AppFooter.tsx, version.ts, baseUrl.ts, notes.ts, main.tsx, the E2E spec, the Gherkin file, the UAT script and its artifact copy). Categories 1 to 7 checked; no findings of the checklist's own.

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/uat/scenarios/TEST-08_footer_app_version.feature, e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md, .claude/artifacts/TEST-08/uat_script.md | UAT artifacts expect exactly one GET /api/version, but React 18 StrictMode in the Vite dev UAT stack runs the effect twice (frontend/src/main.tsx:6) | Review RECOMMENDED 1 (Phase E) | RECOMMENDED | Applied: dropped "one"; expected result now "a GET request ... answers 200" |

Verify by running: not run in a browser (none available). Adjudicated by source reading: main.tsx mounts under React.StrictMode, frontend/Dockerfile serves via the Vite dev server, and AppFooter's effect fires fetchBackendVersion on each mount, so dev mode issues two requests; the isMounted guard discards the first result. The finding holds, so it is applied.

Tests after the change: backend 42 passed, 14 skipped; frontend 33 passed, 0 failed.
