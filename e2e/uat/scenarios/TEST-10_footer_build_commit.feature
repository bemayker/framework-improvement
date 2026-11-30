Feature: TEST-10 Footer shows the build commit
  As a person looking at a running Task Notes instance
  I want the footer to show the short build commit next to the version
  So that I can tell exactly which build I am talking to

  Background:
    Given the Task Notes stack (database, backend, frontend) is running per docker-compose.yml
    And the frontend is available at "http://localhost:5183"
    And the backend is available at "http://localhost:8010"

  Scenario: Footer shows the 7-character commit next to the version (criterion 1)
    Given the backend reports version "0.1.0" and commit "0123456789ab" at "http://localhost:8010/api/version"
    When I open "http://localhost:5183/" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v0.1.0 (0123456)"
    And the commit is shown in the element identified by "app-footer-commit"

  Scenario: Footer shows the version alone when the commit is unknown (criterion 1, edge case)
    Given the backend reports version "0.1.0" and commit "unknown"
    When I open the landing page
    Then the footer reads "Task Notes v0.1.0"
    And there is no element identified by "app-footer-commit"
    And the footer contains no "unknown", "undefined", "null" or empty parentheses

  Scenario: Footer shows no undefined or error while pending or failed (criterion 2)
    Given the version endpoint is unreachable or still pending
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And the footer contains no "undefined", "null" or error text

  Scenario: Component tests cover success, pending and failure paths (criterion 3)
    Given the frontend test suite
    When I run the AppFooter component tests
    Then the test "shows the first 7 characters of the commit next to the version" passes
    And the test "renders only the app name while the version is loading" passes
    And the test "renders without the version when it cannot be resolved" passes
