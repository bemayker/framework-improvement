Feature: TEST-10 Footer shows the build commit

  Background:
    Given the Task Notes app is running at http://localhost:5183

  Scenario: Footer shows the first 7 characters of the build commit next to the version
    Given the backend runs with the build commit "0123456789abcdef0123456789abcdef01234567"
    When I open the landing page
    Then the element with data-testid "app-footer" shows "Task Notes v0.1.0 (0123456)"
    And the footer does not show "0123456789ab"

  Scenario: Footer shows the app name alone when the backend is unreachable
    Given the backend is unreachable
    When I open the landing page
    Then the element with data-testid "app-footer" shows "Task Notes"
    And the footer does not show "undefined", "null", "unknown" or any error text

  Scenario: Footer shows the version alone when the backend reports no commit
    Given the backend runs with no build commit set
    When I open the landing page
    Then the element with data-testid "app-footer" shows "Task Notes v0.1.0"
    And the footer does not show "(unknown)"

  Scenario: The AppFooter component tests cover success, pending and failure
    Given the frontend test suite
    When I run the tests in frontend/src/components/AppFooter.test.tsx
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
