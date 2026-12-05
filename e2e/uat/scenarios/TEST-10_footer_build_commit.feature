Feature: TEST-10 Footer shows the build commit
  As anyone looking at a running Task Notes instance
  I want the footer to show the short build commit next to the version
  So that I can tell exactly which build I am on

  Background:
    Given the stack is running with the backend at "http://localhost:8010" and the frontend at "http://localhost:5183"

  Scenario: Footer shows the first 7 characters of the commit next to the version (criterion 1)
    Given "http://localhost:8010/api/version" answers with version "0.1.0" and commit "0123456789ab"
    When I open "http://localhost:5183/"
    Then the footer identified by "app-footer" reads "Task Notes v0.1.0 (0123456)"
    And the element identified by "app-commit" reads " (0123456)"

  Scenario: Footer shows the version alone while the request is pending (criterion 2)
    Given "http://localhost:8010/api/version" answers with version "0.1.0" and commit "0123456789ab"
    And the network is throttled so the "api/version" request stays pending
    When I open "http://localhost:5183/"
    Then the footer reads "Task Notes" with no commit while the request is pending
    And no element identified by "app-commit" exists
    And the footer text contains no "undefined", "null" or "unknown"
    And once the request completes the footer reads "Task Notes v0.1.0 (0123456)" without a page reload

  Scenario: Footer shows no commit when the request fails (criterion 2)
    Given the backend is stopped
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes"
    And no element identified by "app-commit" exists
    And the footer text contains no "undefined", "null", "unknown" or error text

  Scenario: Component tests cover the success, pending and failure paths (criterion 3)
    When I run the tests in "frontend/src/components/AppFooter.test.tsx" and "frontend/src/api/version.test.ts"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the output lists "renders the first 7 characters of the backend commit next to the version"
    And the output lists "renders no commit while the version request is pending"
    And the output lists "renders no commit and no undefined text when the version request fails"

  Scenario: Backend reports the unknown commit sentinel (edge case)
    Given "http://localhost:8010/api/version" answers with version "0.1.0" and commit "unknown"
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes v0.1.0"
    And no element identified by "app-commit" exists
    And the footer text contains no "unknown"
