Feature: TEST-08 Footer shows the backend version
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that I know which API build I am actually talking to, even after a partial deploy

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the frontend is running at "http://localhost:5183"
    And the backend is running at "http://localhost:8010"

  Scenario: Footer renders the version the backend reports (criterion 1)
    Given the backend answers "GET http://localhost:8010/api/version" with a "version" value
    When I open "http://localhost:5183" in a browser
    Then I see a footer identified by "app-footer" at the bottom of the page
    And the footer reads "Task Notes v" followed by that same backend version
    And the version is shown in an element identified by "app-footer-version"

  Scenario: Version comes from the backend, not from the frontend package (criterion 2)
    Given the "version" field of frontend/package.json differs from the backend's reported version
    When I open "http://localhost:5183" in a browser
    Then the footer shows the backend's version
    And the footer does not show the frontend package's version
    And the browser makes one "GET /api/version" request to the backend that answers 200

  Scenario: Footer renders without a version when it cannot be resolved (criterion 3, edge case)
    Given the backend is stopped
    When I open "http://localhost:5183" in a browser
    Then the page still shows its title and note form
    And the footer reads exactly "Task Notes"
    And the footer contains no "undefined", "null" or "unknown" text and no trailing gap
    And no element identified by "app-footer-version" exists

  Scenario: Footer recovers once the backend is back (criterion 3, edge case)
    Given the backend was stopped and the footer read exactly "Task Notes"
    When I start the backend again and reload "http://localhost:5183"
    Then the footer reads "Task Notes v" followed by the backend's version

  Scenario: A component test covers both the present and the absent version (criterion 4)
    Given the frontend test file src/components/AppFooter.test.tsx
    When I run the AppFooter tests with "npm --prefix frontend test -- src/components/AppFooter.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the test list includes "renders the version fetched from the backend"
    And the test list includes "renders only the app name when the version cannot be resolved"
