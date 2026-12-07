Feature: TEST-07 Uptime endpoint
  GET /api/uptime reports how long the backend process has been running,
  so an operator can tell a restart from a long-lived process.
  There is no UI for this endpoint; every step uses the HTTP API.

  Background:
    Given the stack is running with "docker compose up -d --build"
    And the backend answers on "http://localhost:8010"

  Scenario: Criterion 1 - the endpoint returns 200 with the two fields
    When I send GET "/api/uptime"
    Then the response status is 200
    And the "content-type" header is "application/json"
    And the body has exactly the keys "uptime_seconds" and "started_at"
    And "uptime_seconds" is a number
    And "started_at" is an ISO 8601 timestamp

  Scenario: Criterion 2 - uptime_seconds is non-negative and increases
    When I send GET "/api/uptime" and note "uptime_seconds" as the first value
    And I wait 1 second
    And I send GET "/api/uptime" and note "uptime_seconds" as the second value
    Then both values are greater than or equal to 0
    And the second value is greater than the first value

  Scenario: Criterion 2 - the unit and integration tests pass
    When I run "uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0

  Scenario: Criterion 3 - started_at is captured once and carries an explicit UTC offset
    When I send GET "/api/uptime" twice, a few seconds apart
    Then "started_at" is identical in both bodies
    And "uptime_seconds" grew between them
    And "started_at" ends in "+00:00"

  Scenario: Criterion 3 - the schema and app factory tests pass
    When I run "uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py tests/unit/test_main_unit.py"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0

  Scenario: Criterion 4 - the response is defined by the UptimeResponse schema
    When I send GET "/openapi.json"
    Then the 200 response of "GET /api/uptime" references the "UptimeResponse" schema
    And the file "backend/app/schemas/uptime.py" defines "class UptimeResponse(BaseModel)"

  Scenario: Edge case - a restart changes started_at
    Given I note "started_at" from GET "/api/uptime"
    When I run "docker compose restart backend" and wait until the backend answers again
    And I send GET "/api/uptime"
    Then "started_at" is later than the noted value
    And "uptime_seconds" is only a few seconds

  Scenario: Edge case - a method other than GET is refused
    When I send POST "/api/uptime"
    Then the response status is 405
