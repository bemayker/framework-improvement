Feature: TEST-08 Footer shows the app version
  As a visitor of the Task Notes app
  I want the footer to show the backend's version
  So that I can tell which build I am looking at

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the frontend is running at "http://localhost:5183"
    And the backend is running at "http://localhost:8010"

  Scenario: Footer renders the version on the landing page (criterion 1)
    Given the backend answers GET "/api/version" with a version
    When I open "http://localhost:5183" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version

  Scenario: The version comes from the backend, not the frontend package (criterion 2)
    Given the backend reports version "0.1.0" and frontend/package.json declares "0.0.0"
    When I open the landing page
    Then the footer identified by "app-footer" reads "Task Notes v0.1.0"
    And the footer does not show "0.0.0"
    And the browser made one GET request to "/api/version" on the backend

  Scenario: An unresolved version renders the footer without it (criterion 3)
    Given GET "/api/version" is unreachable
    When I open the landing page
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And the footer does not contain "undefined", "null" or a trailing gap

  Scenario: Component tests cover both the present and the absent paths (criterion 4)
    Given the frontend test suite
    When I run the tests in "frontend/src/components/AppFooter.test.tsx" and "frontend/src/api/version.test.ts"
    Then the run passes: no failed or errored test, and the command exits 0

  Scenario: Footer recovers once the backend is back (edge case)
    Given the backend was stopped and the footer read exactly "Task Notes"
    When I start the backend again and reload the landing page
    Then the footer reads "Task Notes v" followed by the backend's version again
