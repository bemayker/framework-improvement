Feature: TEST-08 Footer shows the app version from the backend
  As anyone looking at a running Task Notes instance
  I want the footer to show the version the backend reports
  So that I can tell which build I am on

  Background:
    Given the backend is running at "http://localhost:8010"
    And the frontend is running at "http://localhost:5183"

  Scenario: Footer renders the backend version fetched at runtime
    When I open "http://localhost:5183/"
    Then the browser requests "GET /api/version" and receives status 200
    And the footer identified by "app-footer" reads "Task Notes v" followed by the version that response returned
    And the footer carries the attribute data-version-state="resolved"

  Scenario: Version comes from the backend, not the frontend package
    Given the "version" in frontend/package.json differs from the "version" in backend/pyproject.toml
    When I open the landing page
    Then the footer shows the backend version
    And the footer does not show the frontend package version

  Scenario: Footer shows the app name alone while the request is pending
    Given the "GET /api/version" request is slow
    When the landing page first renders
    Then the footer reads exactly "Task Notes"
    And it shows no version, no "v", no "undefined" and no "loading" text
    And once the request completes the footer reads "Task Notes v" followed by the version

  Scenario: Footer shows the app name alone when the endpoint is unreachable (edge case)
    Given the request to "/api/version" is blocked or aborted
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And it shows no "unknown", no "undefined", no "null", no dangling "v" and no empty gap
    And the footer carries the attribute data-version-state="unavailable"

  Scenario: Component tests cover both the version present and absent paths
    Given the frontend unit tests in "frontend/src/components/AppFooter.test.tsx" and "frontend/src/api/version.test.ts"
    When I run "npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts"
    Then the run passes: no failed or errored test is reported and the command exits 0
