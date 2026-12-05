Feature: TEST-09 Version endpoint reports the build commit

  Background:
    Given the backend is running on http://localhost:8010

  Scenario: Version endpoint returns version and commit (criterion 1)
    Given BUILD_COMMIT is not set for the backend
    When a client requests GET /api/version
    Then the status is 200
    And the body has exactly the string fields "version" and "commit"

  Scenario: Commit comes from BUILD_COMMIT (criterion 2)
    Given BUILD_COMMIT is "abc1234"
    When a client requests GET /api/version
    Then "commit" is "abc1234"

  Scenario: Commit defaults to unknown when BUILD_COMMIT is unset (criterion 2)
    Given BUILD_COMMIT is not set for the backend
    When a client requests GET /api/version
    Then "commit" is "unknown"

  Scenario: A full 40-character sha is truncated to 12 characters (edge case)
    Given BUILD_COMMIT is "2c7227c4a76220bf1566a3c23c4d3adebab8f464"
    When a client requests GET /api/version
    Then "commit" is "2c7227c4a762"

  Scenario: Response body is defined by a Pydantic schema (criterion 3)
    When a client opens /openapi.json
    Then the VersionResponse schema lists "version" and "commit" as required strings

  Scenario: Set and unset commit paths are covered by tests (criterion 4)
    When the tests in backend/tests/unit/test_config_unit.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py are run
    Then the run reports no failed or errored test and the command exits 0
