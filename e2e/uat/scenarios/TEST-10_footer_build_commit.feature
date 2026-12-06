Feature: TEST-10 Footer shows the build commit
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I know exactly which build I am talking to

  Background:
    Given the Task Notes stack (db, backend, frontend) is running per docker-compose.yml
    And the frontend is served at "http://localhost:5183"
    And the backend answers "GET /api/version" at "http://localhost:8010"

  Scenario: Footer shows the first 7 characters of the commit next to the version (criterion 1)
    Given the backend was built with BUILD_COMMIT "0123456789abcdef" and reports commit "0123456789ab"
    When I open the landing page
    Then the footer identified by "app-footer" reads "Task Notes v" followed by the reported version, then " (0123456)"
    And the commit is shown in the element identified by "app-commit"
    And the version is still shown in the element identified by "app-version"

  Scenario: Footer shows no version and no commit while the request is pending (criterion 2)
    Given the request to "/api/version" is slowed down so that it is still pending
    When I open the landing page
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And the footer text contains no "undefined", "null" or error text

  Scenario: Footer shows no version and no commit when the request fails (criterion 2)
    Given the backend is stopped
    When I open the landing page
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And the footer text contains no "undefined", "null" or error text
    And no element identified by "app-commit" exists

  Scenario: Footer shows the version alone when the commit is unknown (criterion 2, edge case)
    Given the backend was started without BUILD_COMMIT and reports commit "unknown"
    When I open the landing page
    Then the footer identified by "app-footer" reads "Task Notes v" followed by the reported version
    And the footer text contains no parentheses and no "unknown"
    And no element identified by "app-commit" exists

  Scenario: The footer component tests cover the success, pending and failure paths (criterion 3)
    Given the frontend test suite
    When I run the tests in src/components/AppFooter.test.tsx and src/api/version.test.ts
    Then the run passes with no failed or errored test and the command exits 0
    And the reported titles include "renders the first 7 characters of the build commit next to the version"
    And the reported titles include "renders exactly the app name while the version is loading"
    And the reported titles include "renders exactly the app name when the version cannot be resolved"
