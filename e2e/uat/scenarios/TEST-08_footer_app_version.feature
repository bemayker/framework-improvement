Feature: TEST-08 Footer shows the app version
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that I know which backend build the app is talking to

  Background:
    Given the Task Notes stack (db, backend, frontend) is running per docker-compose.yml
    And the frontend is served at "http://localhost:5183"
    And the backend answers GET "/api/version" with a "version" field

  Scenario: Footer renders the backend version on the landing page (criterion 1)
    When I open "http://localhost:5183/" in a browser
    Then the element identified by "app-footer" is visible
    And its text reads "Task Notes v" followed by the "version" value from the page's own GET "/api/version" response

  Scenario: Footer shows the backend version, not the frontend package version (criterion 2)
    Given the "version" in frontend/package.json differs from the "version" in backend/pyproject.toml
    When I open "http://localhost:5183/" in a browser
    Then the footer shows the backend's version
    And the footer does not show the "version" of frontend/package.json
    And frontend/src/components/AppFooter.tsx contains no import of package.json and no version literal

  Scenario: Footer renders the app name alone when the version cannot be resolved (criterion 3, edge case)
    Given GET "/api/version" is unreachable
    When I open "http://localhost:5183/" in a browser
    Then the element identified by "app-footer" reads exactly "Task Notes"
    And the footer text contains no "undefined", no "null", no "unknown" and no dangling "v"

  Scenario: Footer renders the app name alone while the version request is pending (criterion 3, edge case)
    Given GET "/api/version" responds slowly
    When I open "http://localhost:5183/" in a browser
    Then the footer reads exactly "Task Notes" until the response arrives
    And the footer then reads "Task Notes v" followed by the backend's version

  Scenario: Component tests cover both the version-present and version-absent paths (criterion 4)
    Given the frontend unit suite
    When I run the tests in frontend/src/components/AppFooter.test.tsx
    Then the run passes with no failed or errored test and the command exits 0
    And the tests "renders the version the backend reports" and "renders the app name alone when the version request fails" are listed as passed
