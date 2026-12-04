Feature: BUG-01 Server time endpoint is not cached by the edge

  Background:
    Given the backend is running and reachable at the API base URL

  Scenario: GET /api/time responses carry Cache-Control no-store (criterion 1)
    When a client sends GET /api/time
    Then the response status is 200
    And the response carries the header "Cache-Control: no-store"
    And the body has a "now" value ending in "+00:00" and "timezone" equal to "UTC"

  Scenario: A test asserts the header on the response (criterion 2)
    When the tests in backend/tests/integration/test_server_time_integration.py and backend/tests/unit/test_server_time_service_unit.py are run
    Then the run reports no failed or errored test and the command exits 0
    And the test "test_get_time_sets_cache_control_no_store" asserts the Cache-Control header

  Scenario: Two calls a second apart return different values after deploy (criterion 3, human check on the deployed environment)
    Given the fix is deployed behind the CDN and the deployed host is known
    When a client sends GET https://{deployed-host}/api/time
    And waits one second
    And sends GET https://{deployed-host}/api/time again
    Then both responses carry "Cache-Control: no-store"
    And the two "now" values differ

  Scenario: A non-GET method is rejected without a cached body (edge case)
    When a client sends POST /api/time
    Then the response status is 405
