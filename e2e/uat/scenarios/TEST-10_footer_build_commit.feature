Feature: TEST-10 Footer shows the build commit next to the version
  As anyone looking at a running Task Notes instance
  I want the footer to show the short build commit beside the version
  So that I can tell exactly which build I am on

  Background:
    Given the backend is running at "http://localhost:8010"
    And the frontend is running at "http://localhost:5183"

  Scenario: Footer shows the first 7 characters of the commit next to the version
    Given the backend runs with BUILD_COMMIT "1b2117a2a35e0a2cafb6223fdbed8c26b06a9673"
    And "GET /api/version" returns the commit "1b2117a2a35e"
    When I open "http://localhost:5183/"
    Then the footer identified by "app-footer" reads "Task Notes v" followed by the version, a space and "(1b2117a)"
    And the element identified by "app-footer-commit" is visible and holds " (1b2117a)"
    And the footer carries the attribute data-version-state="resolved"

  Scenario: Footer shows the app name alone while the request is pending
    Given the backend runs with BUILD_COMMIT "1b2117a2a35e0a2cafb6223fdbed8c26b06a9673"
    And the "GET /api/version" request is slow
    When the landing page first renders
    Then the footer reads exactly "Task Notes"
    And it shows no version, no brackets, no "undefined" and no "loading" text
    And the element identified by "app-footer-commit" is absent
    And once the request completes the footer reads the version followed by the 7-character commit

  Scenario: Footer shows the app name alone when the request fails
    Given the request to "/api/version" is blocked or aborted
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And it shows no "undefined", no "null", no "unknown", no error text and no empty brackets
    And the footer carries the attribute data-version-state="unavailable"

  Scenario: Footer shows the version alone when the backend reports an unknown commit (edge case)
    Given the backend runs with BUILD_COMMIT unset
    And "GET /api/version" returns the commit "unknown"
    When I open the landing page
    Then the footer reads "Task Notes v" followed by the version and nothing else
    And it shows no "unknown", no brackets and no empty gap
    And the element identified by "app-footer-commit" is absent

  Scenario: Component tests cover the success, pending and failure paths
    Given the frontend unit tests in "frontend/src/components/AppFooter.test.tsx" and "frontend/src/api/version.test.ts"
    When I run "npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts"
    Then the run passes: no failed or errored test is reported and the command exits 0
