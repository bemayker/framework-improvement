Feature: TEST-08 Footer shows the app version
  As a visitor of the Task Notes app
  I want the footer to show the version reported by the backend
  So that I can tell which build I am looking at

  Background:
    Given the Task Notes stack (db, backend, frontend) is running per docker-compose.yml
    And the frontend is reachable at "http://localhost:5183"
    And the backend is reachable at "http://localhost:8010"

  Scenario: Footer renders the backend version on the landing page
    Given the backend answers GET /api/version with a version
    When I open "http://localhost:5183/" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v" followed by that version
    And the version is inside the element identified by "app-footer-version"

  Scenario: Version comes from the backend at runtime, not from frontend package metadata
    Given the backend reports its version through GET /api/version
    And the "version" field of frontend/package.json differs from that value
    When I open the landing page
    Then the footer shows the backend version
    And the footer does not show the frontend package version
    And the browser network panel shows a request to GET /api/version that returned status 200

  Scenario: Version cannot be resolved because the backend is unreachable (edge case)
    Given the backend is stopped or the request to /api/version fails
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And the footer contains no element identified by "app-footer-version"
    And the footer shows no "v", "undefined", "null", "unknown" or empty gap

  Scenario: Footer shows the name alone while the version is loading
    Given the request to /api/version is slow
    When I open the landing page
    Then until the request completes the footer reads exactly "Task Notes"
    And once the request completes the footer reads "Task Notes v" followed by the backend version

  Scenario: Component test asserts both the present and the absent version paths
    Given the frontend test suite
    When I run the tests in frontend/src/components/AppFooter.test.tsx
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the file contains a test for the version present path and a test for the version absent path
