Feature: TEST-06 Echo endpoint
  A caller proves the API is reachable and that query-string handling works end to end
  by asking GET /api/echo to return the text it was given.

  Background:
    Given the backend is running at "http://localhost:8010"

  Scenario: Criterion 1, a msg is echoed back with status 200
    When a client sends GET /api/echo?msg=hello
    Then the status is 200
    And the body is {"echo": "hello"}

  Scenario: Criterion 2, a missing msg is rejected with 422
    When a client sends GET /api/echo with no query string
    Then the status is 422
    And the first entry of detail has type "missing"
    And the first entry of detail has loc ["query", "msg"]

  Scenario: Criterion 3, a msg longer than 200 characters is rejected with 422
    When a client sends GET /api/echo with a msg of 201 characters
    Then the status is 422
    And the first entry of detail has type "string_too_long"
    And the first entry of detail has ctx {"max_length": 200}

  Scenario: Criterion 3 edge case, a msg of exactly 200 characters is accepted
    When a client sends GET /api/echo with a msg of exactly 200 characters
    Then the status is 200
    And the echo field has the same 200 characters

  Scenario: Criterion 4, the response body is defined by a Pydantic schema
    When a reader opens /openapi.json
    Then the 200 response of GET /api/echo references "#/components/schemas/EchoResponse"
    And the msg query parameter of GET /api/echo is required with maxLength 200

  Scenario: Criterion 4, the tests covering the endpoint pass
    When the tests in "backend/tests/unit/test_echo_schema_unit.py", "backend/tests/unit/test_main_unit.py" and "backend/tests/integration/test_echo_integration.py" are run with pytest
    Then the summary line reports no failed or errored test
    And the command exits 0
