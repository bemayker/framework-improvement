Feature: TEST-10 Footer shows the build commit
  As someone looking at a running Task Notes instance
  I want the footer to show the short build commit next to the version
  So that I can tell exactly which build I am on

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is reachable at "http://localhost:5183"
    And the backend is reachable at "http://localhost:8010"

  Scenario: Footer shows the first 7 characters of the commit next to the version
    Given the stack was started with BUILD_COMMIT set to "0123456789abcdef0123456789abcdef01234567"
    And the backend answers GET "/api/version" with commit "0123456789ab"
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" reads "Task Notes v0.1.0 (0123456)"
    And the element identified by "app-footer-commit" reads " (0123456)"

  Scenario: Footer shows no commit while the version request fails
    Given the backend is stopped
    When I open "http://localhost:5183/"
    Then the page loads
    And the element identified by "app-footer" reads exactly "Task Notes"
    And the footer does not contain "undefined", "null", "unknown" or "error"
    And there is no element identified by "app-footer-commit"

  Scenario: Footer shows no commit while the version request is pending
    Given the frontend test AppFooter.test.tsx holds the version request open
    When I run it with vitest
    Then the test "renders no commit while the version request is pending" passes

  Scenario: Component tests cover the success, pending and failure paths
    Given the frontend tests AppFooter.test.tsx and version.test.ts
    When I run them with vitest
    Then the run passes: its summary line reports no failed or errored test, and the command exits 0

  Scenario: Footer shows the version alone when the backend reports the unknown commit (edge case)
    Given the stack was started with no BUILD_COMMIT set
    And the backend answers GET "/api/version" with commit "unknown"
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" reads exactly "Task Notes v0.1.0"
    And there is no element identified by "app-footer-commit"
    And the footer does not contain "unknown" or "unknow"
