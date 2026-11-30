Feature: FEAT-1 Server time endpoint
  As a client of the Task Notes API
  I want GET /api/time to report the server's current time
  So that I can detect clock skew against the API without a second service

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: GET /api/time answers 200 with now and timezone (criterion 1)
    Given the backend is running
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response body has exactly the keys "now" and "timezone"
    And the response body field "timezone" is "UTC"

  Scenario: now is computed per request in UTC with an explicit offset (criterion 2)
    Given the backend is running
    When a client sends a GET request to "/api/time"
    And about one second later the client sends a second GET request to "/api/time"
    Then the two "now" values differ
    And the second "now" value is later than the first
    And both "now" values end with "+00:00"

  Scenario: The response body is defined by a Pydantic schema (criterion 3)
    Given the backend is running
    When a client sends a GET request to "/openapi.json"
    Then the 200 response of "GET /api/time" references the "ServerTimeResponse" component
    And the "ServerTimeResponse" component has the properties "now" and "timezone"

  Scenario: Unit and integration tests cover shape, offset and freshness (criterion 4)
    Given the backend test suites
    When a developer runs the test files "backend/tests/unit/test_server_time_unit.py", "backend/tests/unit/test_main_unit.py" and "backend/tests/integration/test_server_time_integration.py" with "uv run --directory backend pytest -q"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0

  Scenario: The time value is never naive and never ends in Z (edge case)
    Given the backend is running
    When a client sends a GET request to "/api/time"
    Then the "now" value carries an explicit numeric offset
    And the "now" value does not end with "Z"
    And the "now" value is not a bare date-time without an offset

  Scenario: Only GET serves the time (edge case)
    Given the backend is running
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
