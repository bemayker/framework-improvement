Feature: TEST-06 Echo endpoint
  GET /api/echo?msg={text} returns the text it was given. The feature has no UI,
  so every scenario is an HTTP request to the running backend.

  Background:
    Given the backend is running at "http://localhost:8010"

  Scenario: Criterion 1 - msg is echoed back
    When I GET "/api/echo?msg=hello"
    Then the status is 200
    And the body is {"echo": "hello"}

  Scenario: Criterion 2 - missing msg returns 422
    When I GET "/api/echo" with no query string
    Then the status is 422
    And the body's detail has an entry of type "missing" located at query msg

  Scenario: Criterion 3 - msg over 200 characters returns 422
    When I GET "/api/echo" with a msg of 201 "a" characters
    Then the status is 422
    And the body's detail has an entry of type "string_too_long" located at query msg
    And that entry's ctx max_length is 200

  Scenario: Criterion 4 - response body is the EchoResponse schema
    Given the OpenAPI document at "/openapi.json"
    When I read the 200 response of GET /api/echo
    Then it references the EchoResponse schema
    And EchoResponse has one required string property "echo"

  Scenario: Edge case - msg of exactly 200 characters is accepted
    When I GET "/api/echo" with a msg of 200 "a" characters
    Then the status is 200
    And the body's echo value is those 200 "a" characters

  Scenario: Automated tests cover the endpoint
    When I run the tests in backend/tests/unit/test_echo_unit.py, backend/tests/integration/test_echo_integration.py and backend/tests/unit/test_main_unit.py
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
