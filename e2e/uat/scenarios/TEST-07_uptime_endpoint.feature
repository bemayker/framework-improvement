Feature: TEST-07 Uptime endpoint
  GET /api/uptime reports how long the backend process has been running,
  so an operator can tell a restart from a long-lived process.

  Background:
    Given the stack is running from the repo root with "docker compose up -d --build"
    And the backend is reachable at "http://localhost:8010"

  Scenario: Criterion 1, the endpoint returns 200 with both fields
    When a client sends GET "/api/uptime"
    Then the response status is 200
    And the "content-type" header is "application/json"
    And the body is one JSON object with exactly the keys "uptime_seconds" and "started_at"
    And "uptime_seconds" is a number
    And "started_at" is a string

  Scenario: Criterion 2, uptime_seconds is non-negative and increases
    When a client sends GET "/api/uptime"
    And waits one second
    And sends GET "/api/uptime" again
    Then both "uptime_seconds" values are at least 0
    And the second "uptime_seconds" is larger than the first by roughly one second

  Scenario: Criterion 3, started_at is captured once and is UTC with an explicit offset
    When a client sends GET "/api/uptime"
    And waits about five seconds
    And sends GET "/api/uptime" again
    Then "started_at" is identical in both responses
    And "started_at" ends in "+00:00"
    And the second "uptime_seconds" is larger than the first by about five seconds

  Scenario: Criterion 3 edge case, a restart produces a later started_at and a small uptime
    Given a client has read "started_at" from GET "/api/uptime"
    When the backend is restarted with "docker compose restart backend"
    And the backend answers GET "/api/uptime" again
    Then the new "started_at" is later than the earlier one
    And the new "uptime_seconds" is small, a few seconds

  Scenario: Criterion 4, the response body is defined by the UptimeResponse schema
    When a client reads "/openapi.json"
    Then the 200 response of GET "/api/uptime" references the "UptimeResponse" schema
    And the "UptimeResponse" schema has the properties "uptime_seconds" and "started_at"

  Scenario: Automated tests for the endpoint pass
    When the tests in "backend/tests/unit/test_uptime_service_unit.py", "backend/tests/unit/test_uptime_schema_unit.py", "backend/tests/unit/test_main_unit.py" and "backend/tests/integration/test_uptime_integration.py" are run with "uv run --directory backend pytest -q"
    Then the run passes: its summary line reports no failed or errored test
    And the command exits 0
