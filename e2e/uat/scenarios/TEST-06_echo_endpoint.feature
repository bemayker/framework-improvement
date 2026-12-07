Feature: TEST-06 Echo endpoint
  GET /api/echo?msg={text} returns the text it was given.

  Background:
    Given the backend is running on http://localhost:8010

  Scenario: Criterion 1 - a message is echoed back
    When a client requests "/api/echo?msg=hello"
    Then the status is 200
    And the body is {"echo": "hello"}

  Scenario: Criterion 2 - a missing msg is rejected
    When a client requests "/api/echo" with no query string
    Then the status is 422
    And the body's detail[0].type is "missing"
    And the body's detail[0].loc is ["query", "msg"]

  Scenario: Criterion 3 - a msg over 200 characters is rejected
    When a client requests "/api/echo" with a msg of 201 characters
    Then the status is 422
    And the body's detail[0].type is "string_too_long"
    And the body's detail[0].ctx.max_length is 200

  Scenario: Edge case - a msg of exactly 200 characters is accepted
    When a client requests "/api/echo" with a msg of 200 characters
    Then the status is 200
    And the echo field holds the same 200 characters

  Scenario: Criterion 4 - the response is defined by a Pydantic schema
    When a client reads "/openapi.json"
    Then the 200 response of GET /api/echo references the "EchoResponse" schema

  Scenario: The echo tests pass
    When the tests in backend/tests/unit/test_echo_schema_unit.py, backend/tests/unit/test_main_unit.py and backend/tests/integration/test_echo_integration.py are run
    Then the summary line reports no failed or errored test
    And the command exits 0
