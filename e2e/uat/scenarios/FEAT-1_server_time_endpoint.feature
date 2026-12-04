Feature: FEAT-1 Server time endpoint
  As a client of the Task Notes API
  I want GET /api/time to report the server's current time
  So that I can detect clock skew against the API without a second service

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: GET /api/time answers 200 with now and timezone UTC
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response body is a JSON object with exactly the keys "now" and "timezone"
    And the response body field "timezone" is "UTC"

  Scenario: now is computed per request, in UTC with an explicit offset
    When a client sends a GET request to "/api/time"
    And the client waits about one second
    And the client sends a second GET request to "/api/time"
    Then the two "now" values differ
    And the second "now" is later than the first
    And both "now" values end in "+00:00", never "Z" and never without an offset
    And both "now" values agree with the current UTC time to within a few seconds

  Scenario: The response body is defined by a Pydantic schema
    Given the backend source on this branch
    When a reviewer opens "backend/app/schemas/server_time.py"
    Then it defines the class "ServerTimeResponse" with the fields "now" and "timezone"
    And its docstring states the "+00:00" choice
    And "backend/app/routers/server_time.py" declares response_model "ServerTimeResponse"
    And the route returns a "ServerTimeResponse" rather than a dict literal

  Scenario: The FEAT-1 unit and integration tests cover shape, offset and freshness
    When the tests in "tests/unit/test_server_time_schema_unit.py", "tests/unit/test_main_unit.py" and "tests/integration/test_server_time_integration.py" are run with pytest from the backend directory
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the integration file contains the tests "test_get_time_returns_200_with_now_and_timezone_utc", "test_get_time_now_ends_with_plus_zero_offset" and "test_get_time_computes_now_per_request"

  Scenario: A non-GET method on /api/time is rejected (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
