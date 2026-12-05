Feature: TEST-08 Footer shows the app version
  As anyone looking at a running Task Notes instance
  I want the footer to show the version the backend reports
  So that I can tell which build I am on

  Background:
    Given the stack is running with the backend at "http://localhost:8010" and the frontend at "http://localhost:5183"
    And "http://localhost:8010/api/version" answers with a JSON body whose "version" field is "0.1.0"

  Scenario: Footer shows the backend version on the landing page (criterion 1)
    When I open "http://localhost:5183/"
    Then the footer identified by "app-footer" reads "Task Notes v0.1.0"
    And the element identified by "app-version" contains the version from "/api/version"

  Scenario: The version comes from the backend at runtime, not from package.json (criterion 2)
    Given the "version" field of frontend/package.json is "0.0.0"
    When I open "http://localhost:5183/"
    Then the footer shows "v0.1.0" and not "v0.0.0"
    And the browser made a GET request to "http://localhost:8010/api/version" that returned status 200

  Scenario: Footer renders without a version when it cannot be resolved (criterion 3)
    Given the backend is stopped
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes"
    And no element identified by "app-version" exists
    And the footer text contains no "undefined", "null" or "unknown"

  Scenario: Component tests cover both the present and the absent version (criterion 4)
    When I run the tests in "frontend/src/components/AppFooter.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the output lists "renders the version returned by the backend client, not the frontend package version"
    And the output lists "renders the app name without a version when the backend version cannot be fetched"

  Scenario: Footer shows the app name only while the version is loading (criterion 5)
    Given the network is throttled so the "api/version" request stays pending
    When I open "http://localhost:5183/"
    Then the footer reads "Task Notes" with no version while the request is pending
    And once the request completes the footer reads "Task Notes v0.1.0" without a page reload

  Scenario: Version request is aborted mid-flight (edge case)
    Given the browser blocks every request to "/api/version"
    When I open "http://localhost:5183/"
    Then the footer is visible and reads "Task Notes"
    And no element identified by "app-version" exists
