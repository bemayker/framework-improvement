Feature: FEAT-1 Server time endpoint
  As an API client of the Task Notes app
  I want GET /api/time to report the server's current UTC time
  So that I can detect clock skew against the API without a second service

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: GET /api/time answers 200 with now and timezone
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response body has exactly the fields "now" and "timezone"
    And the response body field "timezone" is "UTC"

  Scenario: now is computed per request and carries an explicit +00:00 offset
    When a client sends a GET request to "/api/time" and records "now"
    And the client waits one second
    And the client sends a second GET request to "/api/time" and records "now"
    Then the second "now" is later than the first
    And both "now" values end in "+00:00"
    And neither "now" value ends in "Z"
    And neither "now" value is missing an offset

  Scenario: The response body is defined by a Pydantic schema
    When a client opens "http://localhost:8010/docs" and expands "GET /api/time"
    Then the 200 response names the schema "ServerTimeResponse"
    And that schema has the fields "now" and "timezone"
    And the class "ServerTimeResponse" is defined in "backend/app/schemas/server_time.py"

  Scenario: The tests cover shape, offset and per-request freshness
    Given a checkout of the branch with uv installed
    When the tests in "tests/unit/test_server_time_unit.py" and "tests/integration/test_server_time_integration.py" run from the "backend" directory
    Then the run passes: its summary line reports no failed or errored test
    And the command exits 0

  Scenario: GET /api/echo returns the msg query parameter verbatim
    When a client sends a GET request to "/api/echo?msg=hello%20world"
    Then the response status code is 200
    And the response body field "echo" is "hello world"

  Scenario: GET /api/echo without msg answers 422 (edge case)
    When a client sends a GET request to "/api/echo" with no "msg" query parameter
    Then the response status code is 422

  Scenario: POST to /api/time is not allowed (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
