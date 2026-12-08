Feature: TEST-08 Footer shows the app version reported by the backend
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that I can tell which build of the running instance I am looking at

  Background:
    Given the backend is running at "http://localhost:8010"
    And the frontend is running at "http://localhost:5183"

  Scenario: Footer renders the version string on the landing page
    Given the "version" under [project] in backend/pyproject.toml is known
    When I open "http://localhost:5183/"
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version
    And the version is shown in the element identified by "app-footer-version"

  Scenario: Version comes from the backend at runtime, not from the frontend package
    Given frontend/package.json declares a version different from the backend's
    When I open "http://localhost:5183/"
    Then the page requests GET /api/version on the backend
    And the footer shows the backend's version
    And the footer does not show the version declared in frontend/package.json

  Scenario: Unresolved version renders the app name alone while loading or after a failure
    Given the request to /api/version is unresolved, unreachable, non-OK or malformed
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes"
    And the footer contains no "undefined", "null" or "unknown" text
    And no element identified by "app-footer-version" is present

  Scenario: Component tests cover both the version-present and version-absent paths
    Given the frontend test suite
    When I run the tests in frontend/src/components/AppFooter.test.tsx and frontend/src/api/version.test.ts
    Then the run passes: its summary line reports no failed or errored test and the command exits 0

  Scenario: Backend unreachable leaves the page usable (edge case)
    Given the backend is stopped and nothing listens on port 8010
    When I open "http://localhost:5183/"
    Then the landing page still loads and the footer is visible
    And the footer reads exactly "Task Notes" with no trailing gap
    And starting the backend and reloading the page makes the footer read "Task Notes v" followed by the backend's version
