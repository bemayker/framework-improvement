Feature: TEST-10 Footer shows the build commit
  As a visitor of the Task Notes app
  I want the footer to show the short build commit next to the version
  So that I know exactly which backend build I am talking to

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the frontend is running at "http://localhost:5183"
    And the backend is running at "http://localhost:8010"

  Scenario: Footer shows the first 7 characters of the commit next to the version (criterion 1)
    Given the backend was started with BUILD_COMMIT "1b2117a9c3d4e5f60718293a4b5c6d7e8f901234"
    And the backend answers "GET http://localhost:8010/api/version" with "commit" "1b2117a9c3d4"
    When I open "http://localhost:5183" in a browser
    Then I see a footer identified by "app-footer" at the bottom of the page
    And the footer reads "Task Notes v" followed by the backend's version and " (1b2117a)"
    And the commit is shown in an element identified by "app-footer-commit"
    And that element contains exactly 7 commit characters and not "1b2117a9c3d4"

  Scenario: Footer shows the version alone while the request is pending (criterion 2)
    Given the backend was started with BUILD_COMMIT set
    And the browser network is throttled so that "GET /api/version" is still pending
    When I open "http://localhost:5183" in a browser
    Then the footer reads exactly "Task Notes"
    And the footer contains no "undefined", "null" or error text

  Scenario: Footer shows no version and no commit when the request fails (criterion 2)
    Given the backend was started with BUILD_COMMIT set
    And the browser blocks "GET /api/version"
    When I open "http://localhost:5183" in a browser
    Then the footer reads exactly "Task Notes"
    And the footer contains no "undefined", "null", "(" or error text
    And no element identified by "app-footer-commit" exists

  Scenario: Footer shows the version alone when the backend has no build commit (criterion 1, edge case)
    Given the backend was started with BUILD_COMMIT unset
    And the backend answers "GET http://localhost:8010/api/version" with "commit" "unknown"
    When I open "http://localhost:5183" in a browser
    Then the footer reads "Task Notes v" followed by the backend's version
    And the footer contains no parentheses and no "unknown" text
    And no element identified by "app-footer-commit" exists

  Scenario: Component tests cover the success, pending and failure paths (criterion 3)
    Given the frontend test files src/components/AppFooter.test.tsx and src/api/version.test.ts
    When I run them with "npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the test list includes "shows the first 7 characters of the commit next to the version"
    And the test list includes "renders only the app name while the version is loading"
    And the test list includes "renders only the app name when the version cannot be resolved"
