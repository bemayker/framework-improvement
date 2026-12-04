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
- frontend/src/api/notes.ts: imports `API_BASE_URL` from the new `baseUrl.ts` instead of declaring it
- frontend/src/components/AppFooter.tsx: fetches the backend version on mount; drops the package.json import
- frontend/src/components/AppFooter.test.tsx: present, loading and absent paths with `../api/version` mocked
- frontend/src/components/LandingPage.test.tsx: mocks `../api/version`; footer assertion re-pointed to the mocked backend version
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from the page's `/api/version` response
- e2e/uat/scenarios/TEST-04_page_footer.feature: version source and port corrected
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version source and ports corrected

`frontend/src/components/LandingPage.tsx` is NOT modified: the fetch lives inside `AppFooter`, which `LandingPage.tsx` already renders.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): a double-submit fix in the note-form wiring plausibly adds a LandingPage test. The map row's flagged overlap on `LandingPage.tsx` itself does not apply to this plan, which leaves that file untouched.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix lands in the notes client (an in-flight guard on `createNote`). TEST-08 changes only the base-URL import line.
- frontend/src/components/AppFooter.tsx, AppFooter.test.tsx and e2e/tests/TEST-04_page_footer.spec.ts will be modified by TEST-10 (Footer shows the build commit), which depends on TEST-08 (downstream, not concurrent): TEST-10 must build on this item's merged footer.
