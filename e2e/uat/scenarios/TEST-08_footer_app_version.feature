Feature: TEST-08 Footer shows the app version
  As a person looking at a running Task Notes instance
  I want the footer to show the version the backend reports
  So that I can tell which API build I am actually talking to

  Background:
    Given the Task Notes stack (database, backend, frontend) is running per docker-compose.yml
    And the frontend is available at "http://localhost:5183"
    And the backend is available at "http://localhost:8010"

  Scenario: Footer renders the version the backend reports (criterion 1)
    Given GET "http://localhost:8010/api/version" answers with a version, for example "0.1.0"
    When I open "http://localhost:5183/" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version
    And the version is shown in the element identified by "app-footer-version"

  Scenario: Version comes from the backend, not from the frontend package (criterion 2)
    Given the backend reports version "0.1.0"
    And frontend/package.json declares a different version, "0.0.0"
    When I open the landing page
    Then the browser makes one GET request to "/api/version" on the backend
    And the footer reads "Task Notes v0.1.0"
    And the footer does not show the frontend package version "0.0.0"

  Scenario: Footer renders without a version when the backend is unreachable (criterion 3, edge case)
    Given the backend is stopped
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And the footer contains no "undefined", "null", "unknown" or trailing "v"
    And there is no element identified by "app-footer-version"
    And the footer is not blank

  Scenario: Footer recovers when the backend comes back (criterion 3, edge case)
    Given the backend was stopped and the footer read "Task Notes"
    When I start the backend again and reload the landing page
    Then the footer reads "Task Notes v" followed by the backend's version

  Scenario: Component tests cover both paths (criterion 4)
    Given the frontend test suite
    When I run the AppFooter component tests
    Then the test "shows the version the backend reports once it resolves" passes
    And the test "renders without the version when it cannot be resolved" passes
