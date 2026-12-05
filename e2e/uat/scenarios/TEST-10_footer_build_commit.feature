Feature: TEST-10 Footer shows the build commit
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I can tell exactly which build I am looking at

  Background:
    Given the Task Notes stack (db, backend, frontend) is running per docker-compose.yml
    And the frontend is reachable at "http://localhost:5183"
    And the backend is reachable at "http://localhost:8010"

  Scenario: Footer shows the first 7 characters of the commit next to the version
    Given the backend was started with BUILD_COMMIT "0123456789abcdef0123456789abcdef01234567"
    And GET /api/version answers commit "0123456789ab"
    When I open "http://localhost:5183/" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v0.1.0 (0123456)"
    And the version is inside the element identified by "app-footer-version"
    And "(0123456)" is inside the element identified by "app-footer-commit", right after the version element

  Scenario: Footer shows the name alone while the request is pending
    Given the backend was started with BUILD_COMMIT "0123456789abcdef0123456789abcdef01234567"
    And the request to /api/version is slow
    When I open the landing page
    Then until the request completes the footer reads exactly "Task Notes"
    And the footer shows no "undefined", "null", "unknown" or "()" text
    And once the request completes the footer reads "Task Notes v0.1.0 (0123456)"

  Scenario: Footer shows no commit, version or error text when the request fails
    Given the request to /api/version is blocked or fails
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And the footer contains no element identified by "app-footer-commit"
    And the footer shows no "undefined", "null", "unknown", "error" or "()" text

  Scenario: Footer shows the version alone when the backend commit is unknown (edge case)
    Given the backend was started with BUILD_COMMIT unset
    And GET /api/version answers commit "unknown"
    When I open the landing page
    Then the footer reads exactly "Task Notes v0.1.0"
    And the footer contains no element identified by "app-footer-commit"
    And the footer shows no "unknown", "unknow" or "()" text

  Scenario: Component tests cover the success, pending and failure paths
    Given the frontend test suite
    When I run the tests in frontend/src/components/AppFooter.test.tsx and frontend/src/api/version.test.ts
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And AppFooter.test.tsx contains a test for the success path, a test for the pending path and a test for the failure path
