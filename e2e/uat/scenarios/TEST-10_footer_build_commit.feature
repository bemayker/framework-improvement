Feature: TEST-10 Footer shows the build commit

  Background:
    Given the frontend is served at "http://localhost:5183"

  Scenario: Criterion 1 - the footer shows the first 7 characters of the commit next to the version
    Given the backend reports commit "0123456789ab" from "GET /api/version"
    When I open the landing page
    Then the element with data-testid "app-footer-commit" reads " (0123456)"
    And the element with data-testid "app-footer" reads "Task Notes v0.1.0 (0123456)"

  Scenario: Criterion 2 - the footer degrades without showing undefined or an error
    Given the backend is stopped
    When I open the landing page
    Then the element with data-testid "app-footer" reads "Task Notes"
    And the footer text does not contain "undefined", "null" or "error"

  Scenario: Edge case - the commit is unknown so the footer shows the version alone
    Given the backend reports commit "unknown" from "GET /api/version"
    When I open the landing page
    Then the element with data-testid "app-footer" reads "Task Notes v0.1.0"
    And the footer text does not contain "undefined" or "unknown"
    And no element with data-testid "app-footer-commit" is present

  Scenario: Criterion 3 - a component test covers the success, pending and failure paths
    Given the frontend component tests in "frontend/src/components/AppFooter.test.tsx"
    When I run "npm --prefix frontend test -- src/components/AppFooter.test.tsx"
    Then the run passes with no failed or errored test and the command exits 0
