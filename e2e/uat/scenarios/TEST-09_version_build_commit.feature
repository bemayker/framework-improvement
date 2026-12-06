Feature: TEST-09 Version endpoint reports the build commit

  Background:
    Given the backend is running on http://localhost:8010

  Scenario: Criterion 1 - GET /api/version returns 200 with version and commit strings
    When a client requests GET /api/version
    Then the status is 200
    And the body has exactly the string fields "version" and "commit"

  Scenario: Criterion 2 - commit defaults to unknown when BUILD_COMMIT is not set
    Given the backend was built with no BUILD_COMMIT
    When a client requests GET /api/version
    Then "commit" equals "unknown"

  Scenario: Criterion 2 - commit comes from BUILD_COMMIT
    Given the backend was built with BUILD_COMMIT set to "abc1234"
    When a client requests GET /api/version
    Then "commit" equals "abc1234"

  Scenario: Edge case - a 40-character BUILD_COMMIT is cut to its first 12 characters
    Given the backend was built with BUILD_COMMIT set to "0123456789abcdef0123456789abcdef01234567"
    When a client requests GET /api/version
    Then "commit" equals "0123456789ab"

  Scenario: Criterion 2 - the router holds no commit literal
    When the file backend/app/routers/version.py is opened
    Then the handler calls get_build_commit() and contains no commit string literal

  Scenario: Criterion 3 - the response body is a Pydantic schema
    When the API docs at /docs show the 200 response schema of GET /api/version
    Then the schema is VersionResponse listing "version" and "commit" as required strings
    And backend/app/schemas/version.py declares version: str and commit: str

  Scenario: Criterion 4 - unit and integration tests cover the set and unset commit paths
    When the tests in backend/tests/unit/test_version_service_unit.py, backend/tests/unit/test_config_unit.py, backend/tests/unit/test_version_schema_unit.py and backend/tests/integration/test_version_integration.py are run
    Then the summary line reports no failed or errored test and the command exits 0
    And test_get_version_returns_commit_from_build_commit_env and test_get_version_returns_unknown_commit_when_build_commit_unset are reported as passed
