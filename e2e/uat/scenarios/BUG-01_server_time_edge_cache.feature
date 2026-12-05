Feature: BUG-01 Server time is not served stale from the edge cache

  Background:
    Given the backend API is running

  Scenario: Criterion 1 - the time response forbids caching
    When a client sends GET /api/time
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the body has a "now" ending in "Z" and "timezone" equal to "UTC"

  Scenario: Criterion 2 - a test asserts the header
    When the tests in backend/tests/integration/test_server_time_integration.py are run
    Then the run passes: no failed or errored test, and the command exits 0
    And test_get_time_sets_cache_control_no_store asserts the "cache-control" header equals "no-store"

  Scenario: Criterion 3 - two requests on the deployed environment return different values
    Given the merged change is deployed
    When a client requests GET /api/time on the deployed host, waits one second, and requests it again
    Then the two "now" values differ
    And the response carries "Cache-Control: no-store" and no cache-hit marker

  Scenario: Edge case - a non-GET method is rejected
    When a client sends POST /api/time
    Then the response status is 405
