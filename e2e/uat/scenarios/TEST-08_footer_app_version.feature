Feature: TEST-08 Footer shows the app version
  As anyone looking at a running Task Notes instance
  I want the footer to show the backend's version
  So that I can tell which API build I am talking to

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the backend answers "GET /api/version" at "http://localhost:8010/api/version"

  Scenario: Footer renders the backend's version on the landing page (criterion 1)
    Given the backend reports a version in its "/api/version" response
    When I open "http://localhost:5183" in a browser
    Then I see the footer identified by "app-footer" at the bottom of the page
    And the footer reads "Task Notes v" followed by the version from the "/api/version" response
    And the version is shown in the element identified by "app-footer-version"

  Scenario: Footer version comes from the backend, not from the frontend package (criterion 2)
    Given the backend reports version X in its "/api/version" response
    And "frontend/package.json" declares a different version
    When I open the landing page
    Then the footer shows version X
    And the browser's network log shows a "GET http://localhost:8010/api/version" request answered with status 200 and {"version":"0.1.0"}
    And "frontend/src/components/AppFooter.tsx" contains no version literal and no "package.json" import

  Scenario: Footer renders without a version when it cannot be resolved (criterion 3)
    Given the backend is stopped, so "/api/version" does not answer
    When I open the landing page
    Then the footer reads exactly "Task Notes"
    And the footer contains no "undefined", no "null", no trailing space and no empty gap
    And there is no element identified by "app-footer-version"

  Scenario: Component tests cover both the present and the absent path (criterion 4)
    Given the frontend test files "frontend/src/components/AppFooter.test.tsx" and "frontend/src/api/version.test.ts"
    When I run those test files with "npm --prefix frontend test"
    Then the run reports no failed or errored test
    And the command exits 0

  Scenario: Footer recovers once the backend is reachable again (edge case)
    Given the backend was stopped and the footer read exactly "Task Notes"
    When I start the backend again and reload the landing page
    Then the footer reads "Task Notes v" followed by the backend's version again
