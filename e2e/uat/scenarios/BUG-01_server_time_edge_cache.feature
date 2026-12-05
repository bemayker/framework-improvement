Feature: BUG-01 Server time is not stored by the edge cache

  Background:
    Given the backend is running at "http://localhost:8000"

  Scenario: Criterion 1, the time response carries Cache-Control no-store
    When I request GET "/api/time"
    Then the response status is 200
    And the response header "cache-control" equals "no-store"
    And the body field "timezone" equals "UTC"
    And the body field "now" ends with "+00:00"

  Scenario: Criterion 2, a test asserts the header
    When I run the tests in "backend/tests/integration/test_server_time_integration.py", "backend/tests/unit/test_server_time_service_unit.py" and "backend/tests/unit/test_main_unit.py"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0

  Scenario: Criterion 3, the deployed reproduction returns two different values (human, deployed environment)
    Given the fix is merged and deployed
    When I request GET "https://deployed-host/api/time" twice, one second apart
    Then both responses carry the header "cache-control: no-store"
    And the two "now" values differ

  Scenario: Edge case, POST to the time route is rejected
    When I request POST "/api/time"
    Then the response status is 405
