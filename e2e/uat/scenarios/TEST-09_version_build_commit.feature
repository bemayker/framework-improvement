Feature: TEST-09 Version endpoint reports the build commit
  As a client of the Task Notes API
  I want GET /api/version to tell me which build I am talking to
  So that I can tell which version and commit a deployment is running

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The endpoint answers 200 with version and commit strings
    Given the backend is running
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body has exactly the string fields "version" and "commit"

  Scenario: Commit is "unknown" when BUILD_COMMIT is not set
    Given the backend has been started with the environment variable "BUILD_COMMIT" unset
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: Commit is the value of BUILD_COMMIT when it is set
    Given the backend has been started with "BUILD_COMMIT" set to "abc1234"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "abc1234"

  Scenario: Commit comes from the declared source, not from the router
    Given the file "backend/app/routers/version.py"
    When I read it
    Then it contains no literal commit value
    And it obtains the commit by calling "get_build_commit()"

  Scenario: The response body is defined by a Pydantic schema
    Given the backend is running
    When a client sends a GET request to "/openapi.json"
    Then the schema "VersionResponse" lists "version" and "commit" as required string properties
    And "VersionResponse" is declared in "backend/app/schemas/version.py"

  Scenario: The version tests cover the set and unset commit paths
    Given the backend test suite
    When I run the tests in "backend/tests/unit/test_version_service_unit.py", "backend/tests/unit/test_config_unit.py" and "backend/tests/integration/test_version_integration.py"
    Then the run passes: its summary line reports no failed or errored test
    And the command exits 0

  Scenario: A full 40-character sha is truncated to its first 12 characters (edge case)
    Given the backend has been started with "BUILD_COMMIT" set to "1b2117a2a35e0a2cafb6223fdbed8c26b06a9673"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "1b2117a2a35e"

  Scenario: A blank BUILD_COMMIT is treated as unset (edge case)
    Given the backend has been started with "BUILD_COMMIT" set to an empty string
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"
