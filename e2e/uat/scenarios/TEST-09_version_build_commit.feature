Feature: TEST-09 Version endpoint reports the build commit
  A client can ask the API which build it is talking to.

  Background:
    Given the backend is running with no database required for this endpoint

  Scenario: Criterion 1 - the endpoint returns the version and the commit
    Given BUILD_COMMIT is not set
    When a client requests GET /api/version
    Then the response status is 200
    And the response is JSON with exactly the string fields "version" and "commit"

  Scenario: Criterion 2 - commit comes from BUILD_COMMIT
    Given BUILD_COMMIT is set to "abc1234"
    When a client requests GET /api/version
    Then "commit" is "abc1234"

  Scenario: Criterion 2 - commit defaults to unknown when BUILD_COMMIT is unset
    Given BUILD_COMMIT is not set
    When a client requests GET /api/version
    Then "commit" is "unknown"

  Scenario: Criterion 2 edge case - a full 40-character sha is truncated to 12 characters
    Given BUILD_COMMIT is "3f9c2a7be41d0c5e8a6b9d2f1e4c7a0b5d8e3f6a"
    When a client requests GET /api/version
    Then "commit" is "3f9c2a7be41d"

  Scenario: Criterion 2 edge case - a blank BUILD_COMMIT is treated as unset
    Given BUILD_COMMIT is set to an empty value
    When a client requests GET /api/version
    Then "commit" is "unknown"

  Scenario: Criterion 3 - the response body is defined by a Pydantic schema
    Given the running backend
    When the OpenAPI document at /openapi.json is read
    Then the "VersionResponse" schema lists "version" and "commit" as required strings
    And backend/app/schemas/version.py declares class VersionResponse

  Scenario: Criterion 4 - unit and integration tests cover the set and unset paths
    Given the backend test suite and a reachable database for the integration tier
    When the tests in backend/tests/unit/test_version_service_unit.py, backend/tests/unit/test_config_unit.py, backend/tests/unit/test_version_schema_unit.py and backend/tests/integration/test_version_integration.py are run
    Then each run passes: its summary line reports no failed or errored test and the command exits 0
    And test_get_version_returns_commit_from_build_commit_env and test_get_version_returns_unknown_commit_when_build_commit_unset are present
