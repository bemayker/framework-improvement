Feature: TEST-09 Version endpoint reports the build commit
  As a client of the Task Notes API
  I want GET /api/version to tell me which build I am talking to
  So that I can tie a running backend to the commit it was built from

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The endpoint answers 200 with a version and a commit
    Given the backend was built with BUILD_COMMIT set to "07d1ef9b1c2a"
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body has a string field "version"
    And the response body field "commit" is "07d1ef9b1c2a"

  Scenario: A full 40-character sha is reported as its first 12 characters
    Given the backend was built with BUILD_COMMIT set to "07d1ef9b1c2a3d4e5f60718293a4b5c6d7e8f901"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "07d1ef9b1c2a"

  Scenario: A backend built with no BUILD_COMMIT reports unknown
    Given the backend was built with BUILD_COMMIT unset
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body field "commit" is "unknown"

  Scenario: A blank BUILD_COMMIT counts as unset (edge case)
    Given the backend was built with BUILD_COMMIT set to a blank value
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: The response body is defined by a Pydantic schema
    Given the backend is running
    When a client reads "/openapi.json"
    Then the 200 response of GET "/api/version" references "VersionResponse"
    And "VersionResponse" has exactly the required string properties "version" and "commit"

  Scenario: The set and unset commit paths are covered by tests
    Given the backend test suite
    When the version unit and integration tests run
    Then the set and unset commit tests pass
