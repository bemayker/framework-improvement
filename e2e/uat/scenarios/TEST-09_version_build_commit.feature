Feature: TEST-09 Version endpoint reports the build commit
  A client can ask the API which build it is talking to.

  Background:
    Given the repository root is the working directory
    And port 8010 is free

  Scenario: Criterion 1 - the endpoint returns 200 with version and commit
    Given the backend is running with no BUILD_COMMIT set
    When a client requests GET /api/version
    Then the status is 200
    And the body has the string fields "version" and "commit"

  Scenario: Criterion 2 - commit comes from BUILD_COMMIT and defaults to unknown
    Given the backend was started with BUILD_COMMIT set to "abc1234"
    When a client requests GET /api/version
    Then "commit" is "abc1234"
    Given the backend was started with BUILD_COMMIT unset
    When a client requests GET /api/version
    Then "commit" is "unknown"
    And backend/app/routers/version.py contains no BUILD_COMMIT reference

  Scenario: Criterion 2 edge case - a 40-character sha is truncated to its first 12 characters
    Given the backend was started with BUILD_COMMIT set to "0123456789abcdef0123456789abcdef01234567"
    When a client requests GET /api/version
    Then "commit" is "0123456789ab"

  Scenario: Criterion 3 - the response body is a Pydantic schema
    Given the API's OpenAPI document at /docs
    When a reader opens the VersionResponse schema
    Then it lists "version" and "commit" as required strings
    And backend/app/schemas/version.py declares class VersionResponse with both fields

  Scenario: Criterion 4 - set and unset commit paths are tested
    Given the backend test suites for the version feature
    When tests/unit/test_version_service_unit.py, tests/unit/test_config_unit.py, tests/unit/test_version_schema_unit.py and tests/integration/test_version_integration.py are run
    Then the run passes: no failed or errored test and the command exits 0
    And the collected names include test_get_build_commit_returns_configured_commit_when_set
    And the collected names include test_get_build_commit_returns_unknown_when_unset
    And the collected names include test_get_version_reports_first_12_characters_of_build_commit
    And the collected names include test_get_version_reports_unknown_commit_when_build_commit_unset
