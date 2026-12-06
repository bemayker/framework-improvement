Feature: BUG-01 Server time is not served stale from the edge cache

  Background:
    Given the backend API is running

  Scenario: Criterion 1 - GET /api/time carries Cache-Control no-store
    When a client sends GET /api/time
    Then the response status is 200
    And the response header "Cache-Control" equals "no-store"
    And the body has "now" ending in "+00:00" and "timezone" equal to "UTC"

  Scenario: Criterion 2 - A test asserts the header on the response
    When the server-time tests are run:
      | backend/tests/integration/test_server_time_integration.py |
      | backend/tests/unit/test_server_time_service_unit.py       |
      | backend/tests/unit/test_main_unit.py                      |
    Then the run reports no failed or errored test and the command exits 0
    And test "test_get_time_sets_cache_control_no_store" asserts the "Cache-Control" header equals "no-store"

  Scenario: Criterion 3 - Deployed reproduction returns two different values
    Given the fix is deployed behind the CDN
    When a client sends GET /api/time twice, one second apart
    Then the two "now" values differ
    And the responses carry "Cache-Control: no-store"
    And no CDN cache-status header reports a cache HIT

  Scenario: Edge case - POST /api/time is not allowed
    When a client sends POST /api/time
    Then the response status is 405
