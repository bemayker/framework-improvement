Feature: TEST-09 Version endpoint reports the build commit
  As a client of the Task Notes API
  I want GET /api/version to tell me which build I am talking to
  So that I can tell a deployment's build apart from another

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The version endpoint answers 200 with a version and a commit (criterion 1)
    Given the backend is running
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response content type is "application/json"
    And the response body is a JSON object with exactly the keys "version" and "commit"
    And the response body field "version" is a string
    And the response body field "commit" is a string

  Scenario: Commit defaults to unknown when BUILD_COMMIT is unset (criterion 2)
    Given the backend was started with the environment variable "BUILD_COMMIT" unset
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body field "commit" is "unknown"

  Scenario: Commit comes from BUILD_COMMIT and not from the router (criterion 2)
    Given the backend was started with the environment variable "BUILD_COMMIT" set to "abc123"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "abc123"
    And the response body field "version" is the same value as when "BUILD_COMMIT" was unset
    And the router source "backend/app/routers/version.py" contains no commit string literal

  Scenario: The response body is defined by a Pydantic schema (criterion 3)
    Given the backend is running
    When a client sends a GET request to "/openapi.json"
    Then the schema "VersionResponse" declares the string properties "version" and "commit"
    And both properties are listed as required
    And the schema class is defined in "backend/app/schemas/version.py"

  Scenario: Unit and integration tests cover the set and unset commit paths (criterion 4)
    Given the repository is checked out
    When the version unit tests, the config unit tests and the version integration tests are run
    Then the run reports no failed or errored test
    And the version service unit tests and the version integration tests each include a test for "BUILD_COMMIT" set and one for it unset

  Scenario: A 40-character sha is truncated to its first 12 characters (edge case)
    Given the backend was started with the environment variable "BUILD_COMMIT" set to "0123456789abcdef0123456789abcdef01234567"
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body field "commit" is "0123456789ab"
    And the response body field "commit" has a length of 12
