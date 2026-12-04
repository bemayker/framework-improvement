Feature: BUG-01 Server time is not served stale from the edge cache

  Background:
    Given the API is running

  Scenario: Criterion 1, GET /api/time carries Cache-Control no-store
    When a client requests GET /api/time
    Then the response status is 200
    And the response header Cache-Control is "no-store"

  Scenario: Criterion 2, a test asserts the header on the response
    When the tests in backend/tests/integration/test_server_time_integration.py, backend/tests/unit/test_server_time_service_unit.py and backend/tests/unit/test_main_unit.py are run
    Then the run reports no failed or errored test and the command exits 0
    And test_get_time_sets_cache_control_no_store asserts the Cache-Control header equals "no-store"

  Scenario: Criterion 3, the deployed reproduction returns two different values
    Given the fix is deployed behind the CDN
    When a client requests GET /api/time on the deployed host, waits one second and requests it again
    Then the two "now" values differ
    And the response carries Cache-Control "no-store"

  Scenario: Edge case, a repeated request still carries the header
    When a client requests GET /api/time twice in a row
    Then both responses carry the response header Cache-Control "no-store"
    And both "now" values end in "+00:00"
