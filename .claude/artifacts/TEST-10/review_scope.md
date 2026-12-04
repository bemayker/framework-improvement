# Review scope: TEST-10 (branch feature/TEST-10-footer-build-commit)

## Commits
e7ae0479 test(TEST-10): add UAT scenario and manual script for the build commit in the footer
eb2677ce test(TEST-10): add E2E spec for the build commit in the footer
5d366314 feat(TEST-10): show the build commit in the footer

## Changed files (A=added M=modified D=deleted R=renamed)
A	.claude/artifacts/TEST-10/uat_script.md
A	e2e/tests/TEST-10_footer_build_commit.spec.ts
A	e2e/uat/scenarios/TEST-10_footer_build_commit.feature
A	e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
M	frontend/src/api/version.test.ts
M	frontend/src/api/version.ts
M	frontend/src/components/AppFooter.test.tsx
M	frontend/src/components/AppFooter.tsx
M	frontend/src/components/LandingPage.test.tsx

## Diffstat
 .claude/artifacts/TEST-10/uat_script.md            | 64 ++++++++++++++++++++++
 e2e/tests/TEST-10_footer_build_commit.spec.ts      | 34 ++++++++++++
 .../scenarios/TEST-10_footer_build_commit.feature  | 49 +++++++++++++++++
 .../TEST-10_footer_build_commit_uat_script.md      | 64 ++++++++++++++++++++++
 frontend/src/api/version.test.ts                   | 34 +++++++++++-
 frontend/src/api/version.ts                        | 29 ++++++++--
 frontend/src/components/AppFooter.test.tsx         | 26 ++++++++-
 frontend/src/components/AppFooter.tsx              | 12 ++--
 frontend/src/components/LandingPage.test.tsx       |  2 +-
 9 files changed, 301 insertions(+), 13 deletions(-)

## Not yet due at review time
- Phase F, refactor gate: no planned files (modifies existing ones; Phase H reviews any file it adds)
- Section 15, documentation check: README.md, docs/DEVELOPMENT.md
