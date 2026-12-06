Feature: TEST-08 Footer shows the app version
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that I know which API build I am actually talking to

  Background:
    Given the backend is running at "http://localhost:8010"
    And the frontend is running at "http://localhost:5183"

  Scenario: Footer shows the version the backend reports
    Given "http://localhost:8010/api/version" returns a JSON body with a "version" field
    When I open "http://localhost:5183" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version

  Scenario: The version comes from the backend, not from the frontend package
    Given the backend reports the version "X" at "/api/version"
    When I open the landing page
    Then the version element identified by "app-version" shows "vX"
    And it does not show the "version" field of frontend/package.json

  Scenario: Footer renders without a version when the endpoint is unreachable (edge case)
    Given the backend's "/api/version" endpoint cannot be reached
    When I open the landing page
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And no element identified by "app-version" is present
    And the footer does not contain "undefined" or "null"

  Scenario: The footer component tests cover both paths
    Given the frontend test suite
    When I run the tests in "frontend/src/components/AppFooter.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the test titles include "renders the version the backend reports"
    And the test titles include "renders only the app name when the version cannot be resolved"
