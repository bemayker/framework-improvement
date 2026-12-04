Feature: BUG-01 Server time is not cached by the edge

  Background:
    Given the backend API is running

  Scenario: Criterion 1, the time response carries Cache-Control no-store
    When a client requests GET /api/time
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the "now" value ends in "Z" or "+00:00"

  Scenario: Criterion 2, a test asserts the header on the response
    When the tests in backend/tests/integration/test_server_time_integration.py are run
    Then the run reports no failed or errored test and the command exits 0
    And the file contains the test "test_get_time_returns_cache_control_no_store"

  Scenario: Criterion 3, the deployed reproduction returns two different values
    Given the fix is merged and deployed behind the CDN at "<deployed-host>"
    When a client requests GET https://<deployed-host>/api/time twice, one second apart
    Then the two "now" values differ
    And each response carries the header "Cache-Control" with value "no-store"

  Scenario: Edge case, a write method on the time endpoint is rejected
    When a client sends POST /api/time
    Then the response status is 405
