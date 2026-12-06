Feature: TEST-08 Footer shows the app version
  As a visitor of the Task Notes app
  I want the footer to show the version reported by the backend I am talking to
  So that I can tell which build of the API is actually serving me

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is at "http://localhost:5183"
    And the backend is at "http://localhost:8010"

  Scenario: Footer shows the backend version on the landing page
    Given the backend answers GET "/api/version" with a version
    When I open "http://localhost:5183"
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version
    And the version is shown in the element identified by "app-version"

  Scenario: The version comes from the backend at runtime, not from frontend/package.json
    Given the backend reports a version different from the "version" field of frontend/package.json
    When I open "http://localhost:5183"
    Then the footer shows the backend's version
    And the footer does not show the version from frontend/package.json
    And the browser made one GET request to "/api/version" whose response version is the one shown

  Scenario: The footer renders without a version when the backend is unreachable (edge case)
    Given the backend is stopped
    When I open "http://localhost:5183"
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And no element identified by "app-version" exists
    And the footer shows no "undefined", "null", "unknown" or trailing gap

  Scenario: The footer reads Task Notes while the version is loading
    Given the request to GET "/api/version" has not answered yet
    When the landing page renders
    Then the footer reads exactly "Task Notes"
    And once the request answers the footer changes to "Task Notes v" followed by the backend version

  Scenario: The footer component tests cover both the present and the absent version
    Given the frontend test file src/components/AppFooter.test.tsx
    When I run "npm --prefix frontend test -- src/components/AppFooter.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the tests "renders the backend version once GET /api/version resolves" and "reads exactly Task Notes when the version request fails" are listed as passed
