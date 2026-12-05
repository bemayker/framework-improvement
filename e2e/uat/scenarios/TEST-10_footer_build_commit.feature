Feature: TEST-10 Footer shows the build commit
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I know exactly which build I am talking to

  Background:
    Given the stack is running with frontend at "http://localhost:5183" and backend at "http://localhost:8010"
    And backend/pyproject.toml declares the backend version

  Scenario: Footer shows the first 7 characters of the commit next to the version
    Given the backend reports commit "a1b2c3d4e5f6" on GET /api/version
    When I open "http://localhost:5183/"
    Then the footer identified by "app-footer" reads "Task Notes v" followed by the backend version and " (a1b2c3d)"

  Scenario: Footer shows the app name alone when the version endpoint is unreachable
    Given the backend is stopped
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes"
    And it does not contain a commit, "unknown", "undefined", "null" or an error text

  Scenario: Footer shows the version alone when the backend reports an unknown commit (edge case)
    Given the backend runs without a BUILD_COMMIT so GET /api/version reports commit "unknown"
    When I open "http://localhost:5183/"
    Then the footer reads "Task Notes v" followed by the backend version
    And it does not contain parentheses or "unknown"

  Scenario: Component tests cover the success, pending and failure paths
    When I run the frontend tests in "frontend/src/components/AppFooter.test.tsx", "frontend/src/components/LandingPage.test.tsx" and "frontend/src/api/version.test.ts"
    Then the run passes with no failed or errored test and the command exits 0
