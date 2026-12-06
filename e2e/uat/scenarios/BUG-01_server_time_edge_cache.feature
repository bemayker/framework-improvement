Feature: BUG-01 Server time is not served stale from the edge cache

  Background:
    Given the API is running

  Scenario: Criterion 1 - GET /api/time carries Cache-Control no-store
    When a client sends GET /api/time
    Then the status is 200
    And the Cache-Control response header is "no-store"
    And the body has exactly the keys "now" and "timezone"
    And "timezone" is "UTC"

  Scenario: Criterion 2 - a test asserts the header on the response
    When the server-time integration tests in backend/tests/integration/test_server_time_integration.py are run
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And test_get_time_returns_cache_control_no_store asserts the cache-control header equals "no-store"

  Scenario: Criterion 3 - the deployed reproduction returns two different values
    Given the deployed API behind its edge cache
    When a client sends GET /api/time, waits one second, and sends GET /api/time again
    Then the two "now" values differ
    And both responses carry "Cache-Control: no-store"
    And neither response carries a CDN cache-hit marker

  Scenario: Edge case - a non-GET method is not allowed
    When a client sends POST /api/time
    Then the status is 405
