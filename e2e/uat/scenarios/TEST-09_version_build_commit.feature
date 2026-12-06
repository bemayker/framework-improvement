Feature: TEST-09 Version endpoint reports the build commit
  A client can ask the API which build it is talking to. The endpoint has no UI,
  so every scenario is verified through HTTP requests and the test suite.

  Background:
    Given the backend is running and reachable at http://localhost:8010

  Scenario: Criterion 1 - the endpoint returns 200 with version and commit
    When a client requests GET /api/version
    Then the response status is 200
    And the body has exactly the string fields "version" and "commit"

  Scenario: Criterion 2 - commit is "unknown" when BUILD_COMMIT is unset
    Given BUILD_COMMIT is not set for the backend
    When a client requests GET /api/version
    Then the "commit" field equals "unknown"

  Scenario: Criterion 2 - commit comes from BUILD_COMMIT when it is short
    Given BUILD_COMMIT is set to "abc1234" for the backend
    When a client requests GET /api/version
    Then the "commit" field equals "abc1234"

  Scenario: Edge case - a 40-character sha is cut to its first 12 characters
    Given BUILD_COMMIT is set to "3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8" for the backend
    When a client requests GET /api/version
    Then the "commit" field equals "3f9c2ab71d04"

  Scenario: Criterion 3 - the body is defined by a Pydantic schema
    When a client requests GET /openapi.json
    Then the schema "VersionResponse" declares "version" and "commit" as required strings
    And backend/app/schemas/version.py declares class VersionResponse with version and commit

  Scenario: Criterion 4 - unit and integration tests cover the set and unset commit paths
    When the tests in backend/tests/unit/test_config_unit.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py are run with pytest
    Then the run reports no failed or errored test and the command exits 0
