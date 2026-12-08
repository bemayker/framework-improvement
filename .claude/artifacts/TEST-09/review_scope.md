# Review scope: TEST-09 (branch feature/TEST-09-version-build-commit)

## Commits
4e88e174 test(TEST-09): add UAT scenarios and manual script
33ea5bc7 feat(TEST-09): version endpoint reports the build commit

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
A	e2e/uat/scenarios/TEST-09_version_build_commit.feature
A	e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md

## Diffstat
 .claude/artifacts/TEST-09/uat_script.md            | 59 ++++++++++++++++++++++
 .env.example                                       |  5 ++
 backend/app/core/config.py                         | 12 +++++
 backend/app/routers/version.py                     |  8 +--
 backend/app/schemas/version.py                     |  5 +-
 backend/app/services/version_service.py            | 15 +++++-
 .../tests/integration/test_version_integration.py  | 45 +++++++++++++++--
 backend/tests/unit/test_config_unit.py             | 16 +++++-
 backend/tests/unit/test_version_schema_unit.py     | 24 +++++++++
 backend/tests/unit/test_version_service_unit.py    | 35 +++++++++++++
 docker-compose.yml                                 |  2 +
 .../scenarios/TEST-09_version_build_commit.feature | 43 ++++++++++++++++
 .../TEST-09_version_build_commit_uat_script.md     | 59 ++++++++++++++++++++++
 13 files changed, 316 insertions(+), 12 deletions(-)

## Not yet due at review time
- Phase F, refactor gate: no planned files (modifies existing ones; Phase H reviews any file it adds)
- Section 15, documentation check: README.md, docs/DEVELOPMENT.md
