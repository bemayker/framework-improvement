Feature: BUG-01 Server time is not served stale from the edge cache

  Background:
    Given the backend is running locally on http://localhost:8010

  Scenario: Responses carry Cache-Control no-store (criterion 1)
    When a client requests GET /api/time
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the body has a "now" ending in "+00:00" and "timezone" equal to "UTC"

  Scenario: A test asserts the header (criterion 2)
    When I run the tests in backend/tests/integration/test_server_time_integration.py and backend/tests/unit/test_server_time_service_unit.py
    Then the run reports no failed or errored test and the command exits 0

  Scenario: Deployed environment returns a fresh time (criterion 3)
    Given the change is deployed and the deployed API host is known
    When a client requests GET https://<deployed-host>/api/time twice, one second apart
    Then both responses carry the header "Cache-Control" with value "no-store"
    And the two "now" values differ

  Scenario: Edge case, POST is refused
    When a client sends POST /api/time
    Then the response status is 405
