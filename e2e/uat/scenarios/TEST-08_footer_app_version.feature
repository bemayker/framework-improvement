Feature: TEST-08 Footer shows the app version from the backend
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that the version I see is the one actually deployed

  Background:
    Given the stack is running with "docker compose up -d --build"
    And the frontend is at "http://localhost:5183"
    And the backend reports version "0.1.0" at "http://localhost:8010/api/version"

  Scenario: Footer renders the version on the landing page
    When I open "http://localhost:5183/"
    Then the element identified by "app-footer" contains "Task Notes"
    And the footer reads "Task Notes v0.1.0"

  Scenario: The version comes from the backend at runtime
    Given the frontend package version is "0.0.0"
    When I open "http://localhost:5183/"
    Then one request to "/api/version" with status 200 is made
    And the footer shows "0.1.0" and not "0.0.0"

  Scenario: Unresolvable version renders the footer without it (edge case)
    Given the backend is stopped
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes"
    And the footer text contains none of "v0", "unknown", "undefined" or "null"

  Scenario: Component tests cover both the resolved and the failed path
    When I run the frontend tests in "frontend/src/components/AppFooter.test.tsx"
    Then the run passes with no failed or errored test and the command exits 0

  Scenario: Footer shows the backend version, not the frontend's
    Given the backend reports "0.1.0" and "frontend/package.json" says "0.0.0"
    When I open "http://localhost:5183/"
    Then the footer shows "0.1.0"

  Scenario: Loading state shows the name alone, then the version
    Given the version request is slow
    When the page first renders
    Then the footer reads "Task Notes"
    And once the response arrives the footer reads "Task Notes v0.1.0"
