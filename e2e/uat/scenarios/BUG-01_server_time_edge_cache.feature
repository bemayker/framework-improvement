Feature: BUG-01 Server time is not stored by the edge cache

  Scenario: Criterion 1, GET /api/time carries Cache-Control no-store
    Given the backend is running locally on "http://localhost:8010"
    When a client sends GET "/api/time"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the body field "timezone" is "UTC"
    And the body field "now" ends with "+00:00"

  Scenario: Criterion 2, a test asserts the header
    When the tests in "backend/tests/integration/test_server_time_integration.py" and "backend/tests/unit/test_server_time_service_unit.py" are run
    Then the summary line reports no failed or errored test
    And the command exits 0

  Scenario: Criterion 3, two requests a second apart return different now values
    Given the fix is deployed and the deployed host is known
    When a client sends GET "https://<deployed-host>/api/time" and notes the "now" value
    And the client waits one second
    And the client sends GET "https://<deployed-host>/api/time" again
    Then the second "now" value is later than the first
    And both responses carry the header "Cache-Control" with value "no-store"

  Scenario: Edge case, POST /api/time is refused
    Given the backend is running locally on "http://localhost:8010"
    When a client sends POST "/api/time"
    Then the response status is 405
