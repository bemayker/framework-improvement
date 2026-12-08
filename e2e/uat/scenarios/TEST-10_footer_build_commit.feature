Feature: TEST-10 Footer shows the build commit next to the version
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I can tell exactly which build of the running instance I am looking at

  Background:
    Given the backend is running at "http://localhost:8010"
    And the frontend is running at "http://localhost:5183"

  Scenario: Footer shows the first 7 characters of the commit next to the version
    Given GET /api/version returns a "version" and a "commit" such as "577e259711e6"
    When I open "http://localhost:5183/"
    Then the footer identified by "app-footer" reads "Task Notes v" followed by the version, a space, and the first 7 characters of the commit in parentheses
    And the version is shown in the element identified by "app-footer-version"
    And the commit is shown in the element identified by "app-footer-commit", directly after "app-footer-version"

  Scenario: Pending or failed version request leaves the app name alone
    Given the request to /api/version is unresolved, unreachable, non-OK or malformed
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes"
    And the footer contains no "undefined", "null" or error text and no parentheses
    And no element identified by "app-footer-version" is present
    And no element identified by "app-footer-commit" is present

  Scenario: Component tests cover the success, pending and failure paths
    Given the frontend test suite
    When I run the tests in frontend/src/components/AppFooter.test.tsx and frontend/src/api/version.test.ts
    Then the run passes: its summary line reports no failed or errored test and the command exits 0

  Scenario: Response without a commit shows the version alone (edge case)
    Given GET /api/version returns {"version": "0.1.0"} with no "commit"
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes v0.1.0"
    And no element identified by "app-footer-commit" is present
    And the footer contains no "undefined", "null" or parentheses
