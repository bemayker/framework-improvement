Feature: FEAT-1 Server time endpoint
  As a client of the Task Notes API
  I want GET /api/time to report the server's current time
  So that I can detect clock skew against the API without a second service

  Background:
    Given the Task Notes backend is running
    And the backend API is reachable at "http://localhost:8010"

  Scenario: GET /api/time answers 200 with now and timezone UTC
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response content type is "application/json"
    And the response body has exactly the keys "now" and "timezone"
    And the response body field "timezone" is "UTC"

  Scenario: now is computed per request, in UTC, with an explicit offset
    When a client sends a GET request to "/api/time"
    And waits about one second
    And sends a second GET request to "/api/time"
    Then the "now" value of the second response is later than the "now" value of the first
    And both "now" values end in exactly "+00:00"
    And neither "now" value ends in "Z"
    And neither "now" value is missing an offset

  Scenario: The response body is defined by the ServerTimeResponse Pydantic schema
    Given the OpenAPI document is available at "/openapi.json"
    When the 200 response of "GET /api/time" is inspected
    Then it references the "ServerTimeResponse" schema
    And that schema declares the properties "now" and "timezone"

  Scenario: The FEAT-1 unit and integration tests pass
    Given a checkout of the feature branch with the backend dependencies installed
    When the test files "tests/unit/test_server_time_unit.py", "tests/integration/test_server_time_integration.py" and "tests/unit/test_main_unit.py" are run with pytest from the "backend" directory
    Then the run reports no failed or errored test
    And the command exits with status 0

  Scenario: A non-GET method on /api/time is rejected with 405 (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
    And the response body does not contain a "now" field
