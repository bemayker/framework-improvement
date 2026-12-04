Feature: TEST-07 Uptime endpoint
  As an operator of the Task Notes app
  I want GET /api/uptime to report how long the backend process has been running
  So that I can tell a restart from a long-lived process without reading container logs

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"
    And the backend is running

  Scenario: The endpoint answers 200 with uptime_seconds and started_at (criterion 1)
    When a client sends a GET request to "/api/uptime"
    Then the response status code is 200
    And the response content type is "application/json"
    And the response body has exactly the fields "uptime_seconds" and "started_at"
    And "uptime_seconds" is a JSON number
    And "started_at" is a JSON string

  Scenario: uptime_seconds is non-negative and increases between calls a second apart (criterion 2)
    When a client sends a GET request to "/api/uptime"
    And the client waits one second
    And the client sends a second GET request to "/api/uptime"
    Then both "uptime_seconds" values are 0 or greater
    And the second "uptime_seconds" is larger than the first by about one second

  Scenario: started_at is captured once and carries an explicit UTC offset (criterion 3)
    When a client sends a GET request to "/api/uptime" three times a few seconds apart
    Then "started_at" is the identical string in all three responses
    And "started_at" ends in "+00:00"
    And "started_at" does not end in "Z" and carries no local offset

  Scenario: A backend restart changes started_at and resets uptime_seconds (criterion 3)
    Given a client has read "started_at" from "/api/uptime"
    When the "backend" service is restarted and answers requests again
    And a client sends a GET request to "/api/uptime"
    Then "started_at" is a later time than the value read before the restart
    And "uptime_seconds" is only a few seconds

  Scenario: The response is defined by the UptimeResponse schema (criterion 4)
    When a client sends a GET request to "/openapi.json"
    Then the 200 response schema of "GET /api/uptime" is a reference to "#/components/schemas/UptimeResponse"
    And the "UptimeResponse" schema lists the properties "uptime_seconds" and "started_at"

  Scenario: The uptime tests pass (criteria 1 to 4)
    When the command "uv run --directory backend pytest -q tests/integration/test_uptime_integration.py tests/unit/test_uptime_schema_unit.py tests/unit/test_uptime_service_unit.py tests/unit/test_main_unit.py" is run from the repository root
    Then the summary line reports no failed or errored test
    And the command exits 0

  Scenario: Any method other than GET is rejected with 405 (edge case)
    When a client sends a POST request to "/api/uptime"
    Then the response status code is 405
