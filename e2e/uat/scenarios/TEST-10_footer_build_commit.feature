Feature: TEST-10 Footer shows the build commit
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I know exactly which build I am looking at

  Background:
    Given the backend is running at "http://localhost:8010"
    And the frontend is running at "http://localhost:5183"

  Scenario: Footer shows the first 7 characters of the commit next to the version
    Given "http://localhost:8010/api/version" returns the commit "0123456789ab"
    When I open "http://localhost:5183" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v" followed by the version and " (0123456)"
    And the element identified by "app-commit" shows "(0123456)"

  Scenario: Footer shows only the app name while the request is pending or when it fails
    Given the backend's "/api/version" endpoint cannot be reached
    When I open the landing page
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And no element identified by "app-commit" is present
    And the footer does not contain "undefined", "null", "unknown" or an error message

  Scenario: Footer shows the version alone when the backend reports the unknown commit (edge case)
    Given "http://localhost:8010/api/version" returns the commit "unknown"
    When I open the landing page
    Then the footer identified by "app-footer" reads "Task Notes v" followed by the version
    And no element identified by "app-commit" is present
    And the footer does not contain "unknown"

  Scenario: The footer component tests cover success, pending and failure
    Given the frontend test suite
    When I run the tests in "frontend/src/components/AppFooter.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the test titles include "renders the first 7 characters of the commit next to the version"
    And the test titles include "renders only the app name while the version is loading"
    And the test titles include "renders only the app name when the version request fails"
