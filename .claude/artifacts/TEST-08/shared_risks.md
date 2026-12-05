# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/baseUrl.ts
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/api/notes.ts: API_BASE_URL imported from ./baseUrl instead of defined locally (no behaviour change)
- frontend/src/components/AppFooter.tsx: version fetched from GET /api/version at runtime instead of imported from package.json
- frontend/src/components/AppFooter.test.tsx: version client mocked; present, loading, failure and unknown-sentinel paths
- frontend/src/components/LandingPage.test.tsx: version client mocked; footer assertion uses the backend version
- e2e/tests/TEST-04_page_footer.spec.ts: expected version source moves from frontend/package.json to the backend
- e2e/uat/scenarios/TEST-04_page_footer.feature: expected version source line
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: prerequisite and step 4 version source

frontend/src/components/LandingPage.tsx is NOT modified (the footer owns its fetch), and no backend file is modified (GET /api/version already exists from TEST-05).

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): a double-submit fix in the note-form wiring would plausibly add a test there. The map's existing LandingPage.tsx flag does not cover this file; the overlap moved from the component to its test.
- frontend/src/components/LandingPage.test.tsx may also be modified by TEST-10 (downstream of TEST-08, so not concurrent; listed because the map flags the same file family).
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix changes the notes client; TEST-08's edit there is a two-line import swap.
- frontend/src/components/LandingPage.tsx: no conflict from TEST-08; the map's flag between TEST-08 and BUG-04 on this file can be cleared.
- No backend overlap: TEST-08 touches neither backend/app/main.py nor backend/app/core/config.py, so it is disjoint from TEST-09, BUG-01 and the other router-registration rows.
- No neighbour row lists a file this feature creates (neighbours call: rows=54 independent=44 with-files=2; TEST-02 and TEST-03 file lists do not intersect this set apart from TEST-03's historical LandingPage.test.tsx and docs, both complete items).
