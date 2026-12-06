Feature: TEST-10 Footer shows the build commit
  The landing page footer shows the short build commit next to the version.

  Background:
    Given the stack is running on http://localhost:5183 with the backend on port 8010
    And the landing page footer has data-testid "app-footer"

  Scenario: Criterion 1 - the footer shows the first 7 characters of the commit next to the version
    Given the backend reports commit "0123456789ab" and version "0.1.0" from GET /api/version
    When I open the landing page
    Then the footer reads "Task Notes v0.1.0 (0123456)"
    And the element with data-testid "app-footer-commit" holds " (0123456)"
    And it sits right after the element with data-testid "app-footer-version"

  Scenario: Criterion 2 - an unreachable version endpoint leaves the footer without version or commit
    Given the version endpoint is unreachable
    When I open the landing page
    Then the footer reads "Task Notes"
    And the footer does not contain "undefined", "null" or an error text
    And no element with data-testid "app-footer-commit" exists

  Scenario: Criterion 2 edge case - an unknown commit shows the version alone
    Given the backend reports commit "unknown" and version "0.1.0" from GET /api/version
    When I open the landing page
    Then the footer reads "Task Notes v0.1.0"
    And the footer does not contain "(unknown)"
    And no element with data-testid "app-footer-commit" exists

  Scenario: Criterion 3 - the component test covers success, pending and failure
    Given the frontend test files src/components/AppFooter.test.tsx and src/api/version.test.ts
    When they are run with vitest
    Then the run passes: no failed or errored test and the command exits 0
    And the collected names include "renders the first 7 characters of the commit next to the version once the version request resolves"
    And the collected names include "renders the app name without a version or commit while the version request is pending"
    And the collected names include "renders the app name without a version or commit when the version request fails"
