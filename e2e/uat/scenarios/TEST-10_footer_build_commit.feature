Feature: TEST-10 Footer shows the build commit next to the version
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I can tell exactly which build is serving me

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is at "http://localhost:5183"
    And the backend is at "http://localhost:8010"

  Scenario: Footer shows the first 7 characters of the commit (criterion 1)
    Given the backend was started with BUILD_COMMIT "0123456789abcdef0123456789abcdef01234567"
    When I open the landing page
    Then the element identified by "app-footer" reads "Task Notes v0.1.0 (0123456)"

  Scenario: Pending or failed request shows no commit (criterion 2)
    Given the "GET /api/version" request is blocked or fails
    When I open the landing page
    Then the element identified by "app-footer" reads "Task Notes · version unavailable"
    And it contains neither "undefined", "null" nor a commit

  Scenario: Request still pending shows the name alone (criterion 2, edge case)
    Given the "GET /api/version" request is still pending
    When the page renders
    Then the element identified by "app-footer" reads "Task Notes"
    And it contains no version, no commit and no "undefined"

  Scenario: Unknown commit shows the version alone (criterion 2, edge case)
    Given the backend was started with an empty BUILD_COMMIT so "GET /api/version" reports the commit "unknown"
    When I open the landing page
    Then the element identified by "app-footer" reads "Task Notes v0.1.0"
    And nothing follows the version

  Scenario: Component tests cover success, pending and failure (criterion 3)
    When I run the frontend tests in src/components/AppFooter.test.tsx
    Then the run passes: no failed or errored test is reported and the command exits 0
    And the test names include the success, pending and failure paths for the commit
