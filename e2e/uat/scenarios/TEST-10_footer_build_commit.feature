Feature: TEST-10 Footer shows the build commit
  The landing page footer shows the short build commit next to the version.

  Background:
    Given the frontend is served at "http://localhost:5183"

  Scenario: AC1 - the footer shows the first 7 characters of the commit next to the version
    Given the backend reports version "0.1.0" and commit "abc1234def56" from "GET /api/version"
    When I open the landing page
    Then the element "app-footer" reads "Task Notes v0.1.0 (abc1234)"
    And the element "app-commit" reads "(abc1234)"

  Scenario: AC2 - the footer shows no commit while the version request is pending
    Given the request to "/api/version" is slowed down
    When I open the landing page
    Then the element "app-footer" reads "Task Notes"
    And the element "app-commit" is not present
    And the footer shows no "undefined" and no error text

  Scenario: AC2 - the footer shows no commit when the version request fails
    Given the backend is stopped
    When I open the landing page
    Then the element "app-footer" reads "Task Notes"
    And the element "app-commit" is not present
    And the footer shows no "undefined", no "null" and no error text

  Scenario: AC2 edge case - the backend reports the unknown commit
    Given the backend reports version "0.1.0" and commit "unknown" from "GET /api/version"
    When I open the landing page
    Then the element "app-footer" reads "Task Notes v0.1.0"
    And the element "app-commit" is not present
    And the footer shows no "unknown" and no parentheses

  Scenario: AC3 - the component tests cover the success, pending and failure paths
    Given the frontend test files "src/components/AppFooter.test.tsx", "src/components/LandingPage.test.tsx" and "src/api/version.test.ts"
    When I run them with "npm --prefix frontend test"
    Then the run reports no failed or errored test and the command exits 0
    And "AppFooter.test.tsx" contains the tests "renders the first 7 characters of the commit next to the version", "renders only the app name while the version request is pending" and "renders only the app name when the version request fails"
