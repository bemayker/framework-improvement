Feature: BUG-01 Server time is not served stale from the edge cache

  Background:
    Given the backend is running locally on port 8000

  Scenario: Criterion 1 - GET /api/time carries Cache-Control no-store
    When I send GET /api/time
    Then the response status is 200
    And the Cache-Control header is "no-store"
    And the body has a "now" ending in "+00:00" and "timezone" equal to "UTC"

  Scenario: Criterion 2 - a test asserts the header on the response
    When I run backend/tests/integration/test_server_time_integration.py and backend/tests/unit/test_server_time_service_unit.py with pytest
    Then the run passes: no failed or errored test and the command exits 0
    And test_get_time_sets_cache_control_no_store is among the tests run

  Scenario: Criterion 3 - two requests apart return different times (deployed)
    Given BUG-01 is deployed behind the CDN
    When I GET https://<deployed-host>/api/time, wait two seconds, and GET it again
    Then both responses carry "Cache-Control: no-store"
    And the second "now" is later than the first
    And no Age header greater than 0 is present

  Scenario: Edge case - POST to /api/time is not allowed
    When I send POST /api/time
    Then the response status is 405
