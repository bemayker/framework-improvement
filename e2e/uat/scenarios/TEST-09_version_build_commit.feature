Feature: TEST-09 Version endpoint reports the build commit
  As a client of the Task Notes API
  I want GET /api/version to tell me which build I am talking to
  So that I can tie a running backend to the commit it was built from

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The endpoint answers 200 with string fields version and commit
    Given the backend is running
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body field "version" is a string
    And the response body field "commit" is a string

  Scenario: An unset BUILD_COMMIT reports the commit as unknown
    Given the backend has been started with the environment variable "BUILD_COMMIT" unset
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: A set BUILD_COMMIT is the single source of the reported commit
    Given the backend has been started with "BUILD_COMMIT" set to "abc1234"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "abc1234"
    And the file "backend/app/routers/version.py" contains no commit string literal

  Scenario: A full 40-character sha is truncated to its first 12 characters (edge case)
    Given the backend has been started with "BUILD_COMMIT" set to "0123456789abcdef0123456789abcdef01234567"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "0123456789ab"

  Scenario: A blank BUILD_COMMIT is treated as unset (edge case)
    Given the backend has been started with "BUILD_COMMIT" set to an empty value
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: The response body is declared by a Pydantic schema
    Given the backend is running
    When a client reads "/openapi.json"
    Then the 200 response of "GET /api/version" references "VersionResponse"
    And "VersionResponse" declares string properties "version" and "commit"
    And the class "VersionResponse" is defined in "backend/app/schemas/version.py"

  Scenario: The unit and integration tests cover the set and unset commit paths
    Given the repository is checked out
    When the tests in "backend/tests/unit/test_version_service_unit.py", "backend/tests/unit/test_config_unit.py" and "backend/tests/integration/test_version_integration.py" are run
    Then the run reports no failed or errored test
    And the command exits 0
