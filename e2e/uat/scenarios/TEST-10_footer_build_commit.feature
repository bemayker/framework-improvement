Feature: TEST-10 Footer shows the build commit next to the version
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I can tell which build of the app I am looking at

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is at "http://localhost:5183" and the backend is at "http://localhost:8010"

  Scenario: Footer shows the first 7 characters of the commit next to the version
    Given the backend was started with BUILD_COMMIT "0123456789abcdef"
    And "http://localhost:8010/api/version" answers {"version":"0.1.0","commit":"0123456789ab"}
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" reads "Task Notes v0.1.0 (0123456)"
    And the element identified by "app-version" reads "v0.1.0"
    And the element identified by "app-commit" reads "(0123456)"

  Scenario: Footer shows only the app name while the version request is pending
    Given the request to "http://localhost:8010/api/version" is delayed by 10 seconds
    When I open "http://localhost:5183/"
    Then before the request finishes the element identified by "app-footer" reads exactly "Task Notes"
    And the element identified by "app-version" is not present
    And the element identified by "app-commit" is not present
    And the footer does not contain "undefined"

  Scenario: Footer shows only the app name when the version request fails
    Given the request to "http://localhost:8010/api/version" is blocked
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" reads exactly "Task Notes"
    And the footer does not contain "undefined", "null", "unknown" or an error message

  Scenario: Footer shows the version alone when the backend reports no usable commit (edge case)
    Given the backend was started without BUILD_COMMIT
    And "http://localhost:8010/api/version" answers {"version":"0.1.0","commit":"unknown"}
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" reads exactly "Task Notes v0.1.0"
    And the element identified by "app-commit" is not present
    And the footer does not contain "unknown", "unknow" or "("

  Scenario: The component test covers the success, pending and failure paths
    When I run the test file frontend/src/components/AppFooter.test.tsx
    Then the run passes: no failed or errored test is reported and the command exits 0
