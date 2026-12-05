Feature: TEST-09 Version endpoint reports the build commit
  A client can ask the API which build it is talking to.

  Background:
    Given the backend is running and reachable at http://localhost:8010

  Scenario: Criterion 1 - the endpoint returns 200 with version and commit
    When a client sends GET /api/version
    Then the status is 200
    And the content type is application/json
    And the body has exactly two string fields "version" and "commit"

  Scenario: Criterion 2 - commit comes from BUILD_COMMIT
    Given BUILD_COMMIT is set to "abc1234"
    When a client sends GET /api/version
    Then the "commit" field equals "abc1234"

  Scenario: Criterion 2 - commit defaults to unknown when BUILD_COMMIT is unset
    Given BUILD_COMMIT is not set
    When a client sends GET /api/version
    Then the "commit" field equals "unknown"

  Scenario: Criterion 3 - the response body is defined by a Pydantic schema
    Given the backend source
    When a reviewer opens backend/app/schemas/version.py
    Then class VersionResponse declares version and commit as string fields
    And the API documentation at /docs shows VersionResponse for GET /api/version

  Scenario: Criterion 4 - the unit and integration tests cover the set and unset paths
    Given the backend test suite
    When the tests in backend/tests/unit/test_version_service_unit.py, backend/tests/unit/test_config_unit.py, backend/tests/unit/test_version_schema_unit.py and backend/tests/integration/test_version_integration.py run
    Then the run reports no failed or errored test
    And the command exits 0

  Scenario: Edge case - a full 40-character sha is truncated to its first 12 characters
    Given BUILD_COMMIT is set to "3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8"
    When a client sends GET /api/version
    Then the "commit" field equals "3f9c2ab71d04"

  Scenario: Edge case - a blank BUILD_COMMIT is treated as unset
    Given BUILD_COMMIT is set to an empty string
    When a client sends GET /api/version
    Then the "commit" field equals "unknown"
