# Review scope: TEST-09 (branch feature/TEST-09-version-build-commit)

## Commits
8163973f chore(TEST-09): update documentation
e35591c9 test(TEST-09): add UAT scenarios and manual script
0ca80e31 feat(TEST-09): implement backend

## Changed files (A=added M=modified D=deleted R=renamed)
A	.claude/artifacts/TEST-09/uat_script.md
M	.env.example
M	backend/app/core/config.py
M	backend/app/routers/version.py
M	backend/app/schemas/version.py
M	backend/app/services/version_service.py
M	backend/tests/integration/test_version_integration.py
M	backend/tests/unit/test_config_unit.py
A	backend/tests/unit/test_version_schema_unit.py
M	backend/tests/unit/test_version_service_unit.py
M	docker-compose.yml
M	docs/DEVELOPMENT.md
A	e2e/uat/scenarios/TEST-09_version_build_commit.feature
A	e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md

## Diffstat
 .claude/artifacts/TEST-09/uat_script.md            | 55 ++++++++++++++++++++++
 .env.example                                       |  5 ++
 backend/app/core/config.py                         | 10 ++++
 backend/app/routers/version.py                     |  6 +--
 backend/app/schemas/version.py                     |  3 +-
 backend/app/services/version_service.py            | 14 +++++-
 .../tests/integration/test_version_integration.py  | 40 ++++++++++++++--
 backend/tests/unit/test_config_unit.py             | 24 +++++++++-
 backend/tests/unit/test_version_schema_unit.py     | 22 +++++++++
 backend/tests/unit/test_version_service_unit.py    | 29 ++++++++++++
 docker-compose.yml                                 |  2 +
 docs/DEVELOPMENT.md                                |  2 +
 .../scenarios/TEST-09_version_build_commit.feature | 43 +++++++++++++++++
 .../TEST-09_version_build_commit_uat_script.md     | 55 ++++++++++++++++++++++
 14 files changed, 299 insertions(+), 11 deletions(-)

## Not yet due at review time
- Phase F, refactor gate: no planned files (modifies existing ones; Phase H reviews any file it adds)
