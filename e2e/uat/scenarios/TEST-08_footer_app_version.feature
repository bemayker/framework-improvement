Feature: TEST-08 Footer shows the app version from the backend
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that the version I see is the deployed one, not a value baked into the frontend

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is at "http://localhost:5183" and the backend is at "http://localhost:8010"

  Scenario: Footer renders the version string on the landing page
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" reads "Task Notes v0.1.0"
    And the element identified by "app-version" is visible

  Scenario: Version comes from the backend at runtime, not from package.json
    Given "http://localhost:8010/api/version" answers {"version":"0.1.0"}
    And frontend/package.json declares a different version
    When I open "http://localhost:5183/"
    Then the footer shows "v0.1.0"
    And the footer does not show the version declared in frontend/package.json

  Scenario: Footer renders without a version when the backend is unavailable (edge case)
    Given the backend container is stopped
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" reads exactly "Task Notes"
    And the element identified by "app-version" is not present
    And the footer does not contain "undefined", "null" or "unknown"
    And the heading identified by "landing-title" still reads "Task Notes"

  Scenario: The component test covers both paths
    When I run the test file frontend/src/components/AppFooter.test.tsx
    Then the run passes: no failed or errored test is reported and the command exits 0

  Scenario: GET /api/version returns the backend's version
    When I request "http://localhost:8010/api/version"
    Then the response body is {"version":"0.1.0"}
    And running backend/tests/integration/test_version_integration.py passes with exit code 0
