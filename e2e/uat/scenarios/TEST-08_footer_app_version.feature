Feature: TEST-08 Footer shows the app version
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that I know which build I am talking to, even when the frontend was rebuilt against an older backend

  Background:
    Given the Task Notes stack (db, backend, frontend) is running per docker-compose.yml
    And the frontend is served at "http://localhost:5183"
    And the backend answers "GET /api/version" at "http://localhost:8010"

  Scenario: Footer renders the backend's version on the landing page (criterion 1)
    Given the backend reports a version in its "GET /api/version" response
    When I open the landing page
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version
    And the version is shown in the element identified by "app-version"

  Scenario: Version comes from the backend, not from the frontend package (criterion 2)
    Given the "version" field of frontend/package.json differs from the backend's reported version
    When I open the landing page
    Then the footer shows the backend's version
    And the footer does not show the version from frontend/package.json
    And the browser made one GET request to "/api/version" on the backend
    And the source of the footer contains no version literal and no package.json import

  Scenario: Footer renders without a version when it cannot be resolved (criterion 3, edge case)
    Given the backend is stopped
    When I open the landing page
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And the footer text contains no "v", "undefined", "null", "unknown" or trailing gap
    And no element identified by "app-version" exists

  Scenario: The footer component tests cover both paths (criterion 4)
    Given the frontend test suite
    When I run the tests in src/components/AppFooter.test.tsx and src/api/version.test.ts
    Then the run passes with no failed or errored test and the command exits 0
    And the reported titles include "renders the version the version client resolves next to the app name"
    And the reported titles include "renders exactly the app name when the version cannot be resolved"
