Feature: TEST-08 Footer shows the app version from the backend

  Background:
    Given the backend is running and reachable at the frontend's VITE_API_BASE_URL
    And the frontend is running at http://localhost:5183

  Scenario: Criterion 1 - the footer renders the version on the landing page
    When I open the landing page
    Then the element with data-testid "app-footer" reads "Task Notes v0.1.0"
    And the element with data-testid "app-footer-version" is visible

  Scenario: Criterion 2 - the version comes from the backend, not from package.json
    Given frontend/package.json declares version "0.0.0"
    And GET /api/version responds with version "0.1.0"
    When I open the landing page
    Then the element with data-testid "app-footer" reads "Task Notes v0.1.0"
    And the footer does not read "Task Notes v0.0.0"

  Scenario: Criterion 3 - an unreachable version endpoint renders the footer without a version
    Given GET /api/version is unreachable
    When I open the landing page
    Then the element with data-testid "app-footer" is visible
    And it reads "Task Notes"
    And no element with data-testid "app-footer-version" exists
    And the footer text contains none of "undefined", "null" and "unknown"

  Scenario: Criterion 4 - the component tests cover the version present and absent paths
    When I run the frontend tests in src/components/AppFooter.test.tsx and src/api/version.test.ts
    Then the run passes with no failed or errored test and the command exits 0
