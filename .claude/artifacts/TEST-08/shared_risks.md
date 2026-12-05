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
- frontend/src/api/notes.ts: imports API_BASE_URL from ./baseUrl instead of defining it
- frontend/src/components/AppFooter.tsx: fetches the backend version at runtime; loading and failure show the app name only
- frontend/src/components/AppFooter.test.tsx: present, absent, loading and unknown-sentinel cases
- frontend/src/components/LandingPage.test.tsx: mocks the version client
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from backend/pyproject.toml
- e2e/uat/scenarios/TEST-04_page_footer.feature: version source wording
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version source wording

No backend file is created or modified. frontend/src/components/LandingPage.tsx is not modified.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): a client-side double-submit fix tested through the landing page would edit the same test file; serialize.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix touches the notes client; serialize.
- Runtime contract on GET /api/version shared with TEST-09 (independent, planned in parallel): TEST-09 adds a commit field to the response; this feature reads only version and ignores extra fields, so there is no file overlap and no ordering constraint.
- frontend/src/components/AppFooter.tsx and its test are also edited by TEST-10 (downstream of TEST-08, footer commit), which is sequenced after this item by the dependency graph, not concurrent.
- No neighbours entry lists a file of this feature: only TEST-02 and TEST-03 report files, and of those only TEST-03 (complete) lists frontend/src/api/notes.ts and LandingPage.test.tsx.
