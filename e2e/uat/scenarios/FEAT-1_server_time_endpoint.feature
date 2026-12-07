Feature: FEAT-1 Server time endpoint
  As a client of the Task Notes API
  I want GET /api/time to report the server's current time
  So that I can detect clock skew against the API without a second service

  Background:
    Given the Task Notes backend is running
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: GET /api/time answers 200 with now and timezone (AC1)
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response body has exactly the fields "now" and "timezone"
    And the response body field "timezone" is "UTC"

  Scenario: now is computed per request, in UTC with an explicit offset (AC2)
    When a client sends a GET request to "/api/time"
    And the client waits one second
    And the client sends a second GET request to "/api/time"
    Then both "now" values end with "+00:00"
    And neither "now" value is naive or ends with "Z"
    And the second "now" is at least one second later than the first

  Scenario: The response body is defined by a Pydantic schema (AC3)
    When a client reads the OpenAPI document at "/openapi.json"
    Then the 200 response of GET "/api/time" references the "ServerTimeResponse" schema
    And the "ServerTimeResponse" schema has the properties "now" and "timezone"

  Scenario: The FEAT-1 unit and integration tests pass (AC4)
    Given the backend dependencies are synced with uv
    When the test files "tests/unit/test_server_time_schema_unit.py", "tests/unit/test_server_time_router_unit.py" and "tests/integration/test_server_time_integration.py" are run with pytest from the backend directory
    Then the run passes: no test failed or errored and the command exits 0

  Scenario: POST /api/time is rejected with 405 (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
