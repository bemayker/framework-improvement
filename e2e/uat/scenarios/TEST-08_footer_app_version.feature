Feature: TEST-08 Footer shows the app version

  Background:
    Given the stack is running with the backend on http://localhost:8010 and the frontend on http://localhost:5183

  Scenario: The footer renders the backend version on the landing page
    When I open the landing page
    Then the element with data-testid "app-footer" contains "Task Notes"
    And the element with data-testid "app-version" shows "v" followed by the version returned by GET /api/version

  Scenario: The version comes from the backend at runtime, not from the frontend package
    Given the frontend package version differs from the version the backend reports
    When I open the landing page
    Then the element with data-testid "app-version" shows the backend's version
    And it does not show the frontend package version

  Scenario: An unreachable version endpoint leaves only the app name (edge case)
    Given the request to /api/version is unreachable
    When I open the landing page
    Then the element with data-testid "app-footer" reads exactly "Task Notes"
    And no element with data-testid "app-version" is present
    And the footer text contains none of "undefined", "null", "unknown" or a "v" followed by a digit

  Scenario: The footer shows the app name only while the version request is pending
    Given the request to /api/version is slow
    When I open the landing page
    Then the element with data-testid "app-footer" reads "Task Notes" before the version appears
    And once the request completes the footer shows the version

  Scenario: The component tests cover both the present and absent paths
    When I run the frontend tests in frontend/src/components/AppFooter.test.tsx
    Then the run passes with no failed or errored test and the command exits 0
