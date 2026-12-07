Feature: TEST-06 Echo endpoint
  As an API caller
  I want GET /api/echo?msg={text} to return the text I gave it
  So that I can prove the API is reachable and query-string handling works end to end

  Background:
    Given the backend API is running and reachable at its base URL

  Scenario: Criterion 1 - a msg is echoed back
    When I send GET /api/echo?msg=hello
    Then the response status is 200
    And the response body is {"echo": "hello"}

  Scenario: Criterion 2 - a missing msg is rejected
    When I send GET /api/echo with no query string
    Then the response status is 422
    And the first detail entry has type "missing" and loc ["query", "msg"]

  Scenario: Criterion 3 - a msg over 200 characters is rejected
    When I send GET /api/echo with a msg of 201 characters
    Then the response status is 422
    And the first detail entry has type "string_too_long" and ctx.max_length 200
    And the OpenAPI document declares maxLength 200 on the msg parameter

  Scenario: Criterion 4 - the response body is defined by a Pydantic schema
    When I open the API docs at /docs and expand GET /api/echo
    Then its 200 response references the EchoResponse schema
    And the schema has one string field "echo"

  Scenario: Edge case - a msg of exactly 200 characters is accepted
    When I send GET /api/echo with a msg of exactly 200 characters
    Then the response status is 200
    And the response body echoes the same 200 characters

  Scenario: Automated tests for the echo endpoint pass
    When I run uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py
    Then the run passes with no failed or errored test
    And the command exits 0
