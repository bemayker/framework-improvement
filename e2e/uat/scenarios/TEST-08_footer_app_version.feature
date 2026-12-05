Feature: TEST-08 Footer shows the app version
  As someone looking at a running Task Notes instance
  I want the footer to show the backend's version
  So that I can tell which build I am on

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is reachable at "http://localhost:5183"
    And the backend is reachable at "http://localhost:8010"

  Scenario: Footer renders the version on the landing page
    Given the backend answers GET "/api/version" with the version from backend/pyproject.toml
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" reads "Task Notes v" followed by that version

  Scenario: Version comes from the backend, not from the frontend package
    Given the "version" field of frontend/package.json differs from the version in backend/pyproject.toml
    When I open "http://localhost:5183/"
    Then the footer shows the version from backend/pyproject.toml
    And the footer does not show the "version" field of frontend/package.json
    And the browser made a GET request to "/api/version" that answered 200

  Scenario: Footer renders without a version when the backend is unreachable (edge case)
    Given the backend is stopped
    When I open "http://localhost:5183/"
    Then the page loads
    And the element identified by "app-footer" reads exactly "Task Notes"
    And the footer does not contain "undefined", "null" or "unknown"
    And the footer is not blank

  Scenario: Footer shows the version again once the backend is back (edge case)
    Given the backend was stopped and the footer read "Task Notes"
    When I start the backend again and reload "http://localhost:5183/"
    Then the footer reads "Task Notes v" followed by the version from backend/pyproject.toml

  Scenario: Component tests cover both the present and the absent version path
    Given the frontend tests AppFooter.test.tsx and version.test.ts
    When I run them with vitest
    Then the run passes: its summary line reports no failed or errored test, and the command exits 0
