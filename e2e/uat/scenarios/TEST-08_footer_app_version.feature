Feature: TEST-08 Footer shows the app version
  As someone looking at a running Task Notes instance
  I want the footer to show the backend's version
  So that I know which API build I am actually talking to

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the backend API is running at "http://localhost:8010"

  Scenario: Footer renders the backend version on the landing page (criterion 1)
    Given GET "http://localhost:8010/api/version" returns a version such as "0.1.0"
    When I open "http://localhost:5183" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version
    And the element identified by "app-version" is visible

  Scenario: The version comes from the backend, not from the frontend package (criterion 2)
    Given the "version" field of frontend/package.json differs from the version reported by GET "http://localhost:8010/api/version"
    When I open "http://localhost:5183" in a browser
    Then the footer shows the version reported by the backend
    And the footer does not show the "version" field of frontend/package.json

  Scenario: Footer renders without a version when the backend is unreachable (criterion 3, edge case)
    Given the backend service is stopped
    When I reload "http://localhost:5183" in a browser
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And no element identified by "app-version" exists
    And the footer does not contain "undefined", "null" or "unknown"

  Scenario: Component tests cover the version-present and version-absent paths (criterion 4)
    Given the frontend test files frontend/src/components/AppFooter.test.tsx and frontend/src/api/version.test.ts
    When I run "npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts"
    Then the command exits 0 and its summary line reports no failed or errored test
    And the test titles include "renders the backend version once GET /api/version resolves"
    And the test titles include "renders only the app name when the version request fails"
