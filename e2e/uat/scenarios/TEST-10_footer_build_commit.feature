Feature: TEST-10 Footer shows the build commit

  Background:
    Given the frontend is served at http://localhost:5183

  Scenario: Footer shows the first 7 characters of the commit next to the version
    Given the backend reports version "0.1.0" and commit "abc1234def56" on GET /api/version
    When I open the landing page
    Then the element with data-testid "app-footer" has the text "Task Notes v0.1.0 (abc1234)"
    And the element with data-testid "app-footer-commit" has the text "(abc1234)"

  Scenario: Footer shows no commit and no error text when the version request fails
    Given the request to GET /api/version fails
    When I open the landing page
    Then the element with data-testid "app-footer" has the text "Task Notes"
    And the footer text contains neither "undefined" nor "null" nor an error message
    And no element with data-testid "app-footer-commit" is present

  Scenario: The footer component tests cover the success, pending and failure paths
    Given the frontend test suite
    When I run the tests in frontend/src/components/AppFooter.test.tsx
    Then the run passes with no failed or errored test and the command exits 0

  Scenario: Footer shows the version alone when the backend reports the commit as unknown
    Given the backend reports version "0.1.0" and commit "unknown" on GET /api/version
    When I open the landing page
    Then the element with data-testid "app-footer" has the text "Task Notes v0.1.0"
    And no element with data-testid "app-footer-commit" is present
    And the footer text contains neither "unknown" nor empty parentheses
