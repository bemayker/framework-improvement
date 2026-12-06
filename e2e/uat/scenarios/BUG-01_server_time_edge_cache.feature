Feature: BUG-01 Server time is not served stale from the edge cache

  Background:
    Given the backend is running at "http://localhost:8010"

  Scenario: GET /api/time carries Cache-Control no-store
    When a client requests GET "/api/time"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the body has "now" ending in "+00:00" and "timezone" equal to "UTC"

  Scenario: A test asserts the header on the response
    When the tests in "backend/tests/integration/test_server_time_integration.py" and "backend/tests/unit/test_server_time_service_unit.py" are run with "uv run --directory backend pytest -q"
    Then the run passes with no failed or errored test and the command exits 0
    And the test "test_get_server_time_sets_cache_control_no_store" is among them

  Scenario: After deploy the reproduction returns two different values
    Given the fix is deployed and the deployed host is known
    When GET "/api/time" is requested twice, one second apart
    Then the two "now" values differ

  Scenario: POST to /api/time is rejected
    When a client sends POST "/api/time"
    Then the response status is 405
