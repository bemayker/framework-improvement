Feature: TEST-10 Footer shows the build commit
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I know exactly which build I am looking at

  Background:
    Given the Task Notes stack (frontend, backend, database) is running per docker-compose.yml
    And the frontend is reachable at "http://localhost:5183"
    And the backend is reachable at "http://localhost:8010"

  Scenario: Footer shows the first 7 characters of the commit next to the version (criterion 1)
    Given the backend reports version "0.1.0" and commit "0123456789ab" through GET /api/version
    When I open the landing page
    Then the footer identified by "app-footer" reads "Task Notes v0.1.0 (0123456)"
    And the commit sits in the element identified by "app-commit"

  Scenario: Footer shows the version alone while the request is pending (criterion 2)
    Given the version request is slowed so that it is still pending
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And the footer never shows "undefined", "null" or an error

  Scenario: Footer shows no commit when the request fails (criterion 2)
    Given the version endpoint fails or the backend is stopped
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And no element identified by "app-commit" exists
    And the footer never shows "undefined", "null" or an error

  Scenario: Footer shows the version alone when the commit is unknown (criterion 2, edge case)
    Given the backend reports version "0.1.0" and commit "unknown"
    When I open the landing page
    Then the footer reads "Task Notes v0.1.0"
    And no element identified by "app-commit" exists
    And the footer does not show "unknown"

  Scenario: Component tests cover success, pending and failure (criterion 3)
    Given the frontend test suite
    When I run the AppFooter component tests
    Then the success, pending and failure tests pass
