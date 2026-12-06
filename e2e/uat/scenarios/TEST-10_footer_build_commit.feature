Feature: TEST-10 Footer shows the build commit
  The landing page footer shows the first 7 characters of the build commit,
  taken from GET /api/version, in parentheses after the version TEST-08 added.

  Background:
    Given the frontend is reachable at http://localhost:5183
    And the backend is reachable at http://localhost:8010

  Scenario: Criterion 1 - the footer shows the first 7 characters of the commit next to the version
    Given the backend runs with BUILD_COMMIT set to "3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8"
    When I open the landing page
    Then the element with data-testid "app-footer" reads "Task Notes v0.1.0 (3f9c2ab)"
    And the element with data-testid "app-commit" reads "(3f9c2ab)"

  Scenario: Criterion 2 - while the request is pending the footer shows no version and no error
    Given the response of GET /api/version is delayed
    When I open the landing page
    Then the element with data-testid "app-footer" reads exactly "Task Notes"
    And the footer contains neither "undefined" nor "unknown" nor an error text

  Scenario: Criterion 2 - when the request fails the footer shows no version and no error
    Given the backend is stopped
    When I open the landing page
    Then the element with data-testid "app-footer" reads exactly "Task Notes"
    And the footer contains neither "undefined" nor "null" nor an error text

  Scenario: Edge case - an unknown commit leaves the version alone
    Given the backend runs without BUILD_COMMIT
    When I open the landing page
    Then the element with data-testid "app-footer" reads "Task Notes v0.1.0"
    And there is no element with data-testid "app-commit"

  Scenario: Criterion 3 - the component test covers the success, pending and failure paths
    When the tests in frontend/src/components/AppFooter.test.tsx are run
    Then the run reports no failed or errored test and the command exits 0
    And the tests "renders the first 7 characters of the commit after the version", "reads exactly Task Notes while the version is loading" and "reads exactly Task Notes when the version request fails" are listed as passed

  Scenario: Automated E2E - the footer specs pass
    When the tests in e2e/tests/TEST-10_footer_build_commit.spec.ts and e2e/tests/TEST-08_footer_app_version.spec.ts are run with Playwright
    Then the run reports no failed or errored test and the command exits 0
