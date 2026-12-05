Feature: TEST-09 Version endpoint reports the build commit
  As a client of the Task Notes API
  I want GET /api/version to tell me which build I am talking to
  So that I can tell a deployed build from another one

  Background:
    Given the Task Notes backend is running on "http://localhost:8010"

  Scenario: The endpoint answers 200 with version and commit strings
    Given the backend was started with the environment variable "BUILD_COMMIT" set to "abc1234"
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body field "version" is a string
    And the response body field "commit" is "abc1234"

  Scenario: A full 40-character sha is cut to its first 12 characters
    Given the backend was started with "BUILD_COMMIT" set to "0123456789abcdef0123456789abcdef01234567"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "0123456789ab"
    And the response body field "commit" is exactly 12 characters long

  Scenario: An unset BUILD_COMMIT reports unknown
    Given the backend was started with the environment variable "BUILD_COMMIT" unset
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body field "commit" is "unknown"

  Scenario: A blank BUILD_COMMIT reports unknown (edge case)
    Given the backend was started with "BUILD_COMMIT" set to three spaces
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: The commit is not a literal in the router
    Given the file "backend/app/routers/version.py"
    When the file is read
    Then it contains no quoted commit value
    And the commit is obtained from "get_build_commit()"

  Scenario: The response body is defined by a Pydantic schema
    Given the backend is running
    When a client sends a GET request to "/openapi.json"
    Then "components.schemas.VersionResponse" requires "version" and "commit"
    And both fields have type "string"
    And the class "VersionResponse" is declared in "backend/app/schemas/version.py"

  Scenario: The unit and integration tests for the version endpoint pass
    Given the backend test suite and a reachable PostgreSQL instance with "DATABASE_URL" exported
    When the tests in "backend/tests/unit/test_config_unit.py", "backend/tests/unit/test_version_service_unit.py", "backend/tests/unit/test_version_schema_unit.py" and "backend/tests/integration/test_version_integration.py" run
    Then the summary line reports no failed or errored test
    And the command exits with code 0
