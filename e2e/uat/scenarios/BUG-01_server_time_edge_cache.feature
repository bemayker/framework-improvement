Feature: BUG-01 Server time endpoint is never served from an edge cache

  Background:
    Given the backend API is running at "http://localhost:8000"

  Scenario: Criterion 1 - the time response carries Cache-Control no-store
    When I send GET /api/time
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the body field "timezone" is "UTC"
    And the body field "now" ends with "+00:00"

  Scenario: Criterion 2 - a test asserts the header on the response
    Given the repository is checked out on the feature branch
    When I run the pytest files backend/tests/integration/test_server_time_integration.py and backend/tests/unit/test_server_time_service_unit.py
    Then the run reports no failed or errored test and the command exits 0
    And the test "test_get_time_sets_cache_control_no_store" asserts the "cache-control" header equals "no-store"

  Scenario: Criterion 3 - the deployed reproduction returns two different values
    Given the fix is deployed at "https://{deployed-host}"
    When I send GET /api/time, wait one second, and send GET /api/time again
    Then the two "now" values differ

  Scenario: Edge case - a second request is not served from cache
    Given I have sent GET /api/time once
    When I send GET /api/time again after at least one second
    Then the second "now" value is later than the first
    And the second response still carries "Cache-Control: no-store"

  Scenario: Edge case - other methods are rejected
    When I send POST /api/time
    Then the response status is 405
