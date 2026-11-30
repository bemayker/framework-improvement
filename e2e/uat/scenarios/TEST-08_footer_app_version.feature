Feature: TEST-08 Footer shows the app version
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that I know which API build I am actually talking to

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is reachable at "http://localhost:5183"
    And the backend is reachable at "http://localhost:8010"

  Scenario: Footer renders the backend version on the landing page (criterion 1)
    Given the backend reports a version through GET /api/version
    When I open the landing page
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version
    And the version sits in the element identified by "app-version"

  Scenario: Version comes from the backend, not from the frontend package (criterion 2)
    Given the backend reports version "0.1.0" and frontend/package.json declares "0.0.0"
    When I open the landing page
    Then the footer shows "0.1.0"
    And the footer does not show "0.0.0"

  Scenario: Footer omits an unresolved version (criterion 3, edge case)
    Given the version endpoint fails or the backend is stopped
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And no element identified by "app-version" exists
    And the footer never shows "undefined", "null" or "unknown"

  Scenario: Footer recovers once the backend is back (criterion 3, edge case)
    Given the backend was stopped and the footer reads exactly "Task Notes"
    When I start the backend again and reload the landing page
    Then the footer reads "Task Notes v" followed by the backend's version

  Scenario: Component tests cover both paths (criterion 4)
    Given the frontend test suite
    When I run the AppFooter and version client tests
    Then the version-present and version-absent tests pass
