Feature: TEST-07 Uptime endpoint
  As an operator of the Task Notes app
  I want GET /api/uptime to report how long the backend process has been running
  So that I can tell a restart from a long-lived process without reading container logs

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The endpoint answers 200 with uptime_seconds and started_at
    Given the backend is running
    When a client sends a GET request to "/api/uptime"
    Then the response status code is 200
    And the response content type is "application/json"
    And the response body has exactly the fields "uptime_seconds" and "started_at"
    And the response body field "uptime_seconds" is a number
    And the response body field "started_at" is an ISO 8601 timestamp

  Scenario: uptime_seconds is non-negative and increases between two calls a second apart
    Given the backend is running
    When a client sends a GET request to "/api/uptime" and notes "uptime_seconds"
    And the client waits one second
    And the client sends a second GET request to "/api/uptime"
    Then both "uptime_seconds" values are 0 or greater
    And the second value is larger than the first by at least 1

  Scenario: started_at is captured once and serialised in UTC with an explicit offset
    Given the backend is running
    When a client sends two GET requests to "/api/uptime" a few seconds apart
    Then "started_at" is identical in both responses
    And "started_at" ends with "+00:00", not "Z" and not a local offset
    And "uptime_seconds" has grown between the two responses

  Scenario: A restarted backend reports a later started_at and a small uptime
    Given the backend answered a GET request to "/api/uptime" and "started_at" was noted
    When the "backend" service is restarted and is running again
    And a client sends a GET request to "/api/uptime"
    Then "started_at" is later than the noted value
    And "uptime_seconds" is only a few seconds

  Scenario: The response body is defined by the UptimeResponse schema
    Given the backend is running
    When a client reads "/openapi.json"
    Then the 200 response of GET "/api/uptime" references the "UptimeResponse" schema
    And the "UptimeResponse" schema has the fields "uptime_seconds" and "started_at"

  Scenario: A non-GET method is rejected (edge case)
    Given the backend is running
    When a client sends a POST request to "/api/uptime"
    Then the response status code is 405

  Scenario: The uptime test suites pass
    Given the backend dependencies are synced with uv
    When the files "tests/unit/test_uptime_service_unit.py", "tests/unit/test_uptime_schema_unit.py", "tests/unit/test_main_unit.py" and "tests/integration/test_uptime_integration.py" are run with "uv run --directory backend pytest -q"
    Then the run reports no failed or errored test
    And the command exits 0
