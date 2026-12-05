Feature: TEST-09 Version endpoint reports the build commit
  A client can ask the API which build it is talking to.

  Background:
    Given the backend is running at "http://localhost:8010"

  Scenario: Criterion 1 - the endpoint returns 200 with version and commit strings
    Given BUILD_COMMIT is not set
    When a client requests GET /api/version
    Then the status is 200
    And the body has a string field "version"
    And the body has a string field "commit"

  Scenario: Criterion 2 - a full sha is shortened to its first 12 characters
    Given BUILD_COMMIT is "0123456789abcdef0123456789abcdef01234567"
    When a client requests GET /api/version
    Then the field "commit" is "0123456789ab"

  Scenario: Criterion 2 - a short value is returned unchanged
    Given BUILD_COMMIT is "abc1234"
    When a client requests GET /api/version
    Then the field "commit" is "abc1234"

  Scenario: Criterion 2 - an unset value yields the default
    Given BUILD_COMMIT is not set
    When a client requests GET /api/version
    Then the field "commit" is "unknown"

  Scenario: Criterion 2 edge case - a blank value counts as unset
    Given BUILD_COMMIT is "   "
    When a client requests GET /api/version
    Then the field "commit" is "unknown"

  Scenario: Criterion 3 - the response body is declared by a Pydantic schema
    When the OpenAPI document at /openapi.json is read
    Then GET /api/version responds with schema "VersionResponse"
    And "VersionResponse" requires the string fields "version" and "commit"

  Scenario: Criterion 4 - unit and integration tests cover the set and unset paths
    When the tests in "backend/tests/unit/test_config_unit.py" and "backend/tests/unit/test_version_service_unit.py" are run
    And the tests in "backend/tests/integration/test_version_integration.py" are run
    Then each run passes: its summary line reports no failed or errored test, and the command exits 0
    And "test_get_version_returns_build_commit_when_set" and "test_get_version_reports_unknown_commit_when_build_commit_unset" are among the tests that ran
