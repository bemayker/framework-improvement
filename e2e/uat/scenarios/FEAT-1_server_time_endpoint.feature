Feature: FEAT-1 Server time endpoint
  As a client of the Task Notes API
  I want GET /api/time to report the server's current time
  So that I can detect clock skew against the API without a second service

  Background:
    Given the Task Notes backend is running
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: GET /api/time answers 200 with now and timezone
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response content type is "application/json"
    And the response body has exactly the keys "now" and "timezone"
    And the response body field "timezone" is "UTC"

  Scenario: now is UTC with an explicit +00:00 offset and is computed per request
    When a client sends a GET request to "/api/time"
    And the client waits about one second
    And the client sends a second GET request to "/api/time"
    Then both "now" values end with "+00:00"
    And neither "now" value ends with "Z"
    And the second "now" value is later than the first by roughly one second

  Scenario: The response body is defined by the ServerTimeResponse schema
    When a client reads "/openapi.json"
    Then the 200 response of GET "/api/time" references the "ServerTimeResponse" schema

  Scenario: The FEAT-1 unit and integration tests pass
    When the tests in "backend/tests/unit/test_server_time_unit.py", "backend/tests/unit/test_main_unit.py" and "backend/tests/integration/test_server_time_integration.py" are run
    Then the run reports no failed or errored test
    And the command exits 0

  Scenario: A POST to /api/time is rejected with 405 (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
