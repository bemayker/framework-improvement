Feature: TEST-08 Footer shows the backend's app version
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports at runtime
  So that the footer always names the build that is actually serving me

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is at "http://localhost:5183"
    And the backend is at "http://localhost:8010"

  Scenario: Footer renders the version (criterion 1)
    When I open the landing page
    Then the element identified by "app-footer" reads "Task Notes v" followed by the backend's version

  Scenario: Version comes from the backend at runtime (criterion 2)
    Given "GET /api/version" returns a version that differs from the "version" field of frontend/package.json
    When I open the landing page
    Then the footer shows the version from the "GET /api/version" response
    And it does not show the frontend package version
    And the browser made one "GET /api/version" request that returned status 200

  Scenario: Unavailable state (criterion 3, edge case)
    Given the "GET /api/version" request is blocked or fails
    When I open the landing page
    Then the footer reads "Task Notes · version unavailable"
    And it shows no "undefined", no "null" and nothing after a bare "v"

  Scenario: Component tests cover both the present and the absent version (criterion 4)
    When I run the frontend tests in src/components/AppFooter.test.tsx and src/api/version.test.ts
    Then the run passes: no failed or errored test is reported and the command exits 0

  Scenario: Loading state (criterion 5, edge case)
    Given the "GET /api/version" request is still pending
    When the page renders
    Then the footer reads "Task Notes" with no "v" after it

  Scenario: Endpoint returns the backend version (criterion 6)
    When I send "GET /api/version" to the backend
    Then I receive status 200 and a JSON body whose "version" equals the version in backend/pyproject.toml

  Scenario: Backend scope is stated (criterion 7)
    When I read the Plan Overview and Backend Plan of the TEST-08 plan
    Then both say no backend file changes because GET /api/version already exists
    And the branch diff against main lists no file under backend/
