Feature: TEST-10 Footer shows the build commit

  Background:
    Given the stack is running with docker compose
    And the backend reports version "0.1.0" on GET /api/version

  Scenario: The footer shows the first 7 characters of the commit next to the version
    Given the backend was built with BUILD_COMMIT 4c9353034c00befc2248253cd0a797b6b10e7dbb
    When I open the landing page
    Then the element with data-testid "app-footer" reads "Task Notes v0.1.0 (4c93530)"
    And the element with data-testid "app-footer-commit" reads "4c93530"

  Scenario: The footer shows no version and no commit when the request fails
    Given the backend is stopped
    When I open the landing page
    Then the element with data-testid "app-footer" reads exactly "Task Notes"
    And the footer does not contain "undefined", "null" or an error message

  Scenario: The footer shows the version alone when the commit is unknown
    Given the backend was built without BUILD_COMMIT and reports commit "unknown"
    When I open the landing page
    Then the element with data-testid "app-footer" reads exactly "Task Notes v0.1.0"
    And the footer does not contain "unknown" or parentheses

  Scenario: A component test covers the success, pending and failure paths
    Given the frontend dependencies are installed
    When I run the tests in frontend/src/components/AppFooter.test.tsx and frontend/src/api/version.test.ts
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
