Feature: TEST-10 Footer shows the build commit
  As someone looking at a running Task Notes instance
  I want the footer to show the short build commit next to the version
  So that I know exactly which build I am talking to

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the backend API is running at "http://localhost:8010"

  Scenario: Footer shows the first 7 characters of the commit next to the version (criterion 1)
    Given the backend was started with BUILD_COMMIT "abcdef123456"
    And GET "http://localhost:8010/api/version" returns a version such as "0.1.0" and the commit "abcdef123456"
    When I open "http://localhost:5183" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v0.1.0 (abcdef1)"
    And the element identified by "app-commit" reads "(abcdef1)"

  Scenario: Footer shows only the app name while the version request is pending (criterion 2)
    Given the browser network is throttled to "Slow 3G"
    When I reload "http://localhost:5183" while GET "http://localhost:8010/api/version" is pending
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And the footer does not contain "undefined", "null" or an error text

  Scenario: Footer shows only the app name when the version request fails (criterion 2)
    Given the backend service is stopped
    When I reload "http://localhost:5183" in a browser
    Then the footer identified by "app-footer" reads exactly "Task Notes"
    And no element identified by "app-version" exists
    And no element identified by "app-commit" exists
    And the footer does not contain "undefined", "null", "unknown" or an error text

  Scenario: Footer shows the version alone when the backend reports no usable commit (criterion 2, edge case)
    Given the backend was started with an empty BUILD_COMMIT so that GET "http://localhost:8010/api/version" reports the commit "unknown"
    When I open "http://localhost:5183" in a browser
    Then the footer identified by "app-footer" reads "Task Notes v0.1.0"
    And no element identified by "app-commit" exists
    And the footer does not contain "unknown" or parentheses

  Scenario: Component tests cover the success, pending and failure paths (criterion 3)
    Given the frontend test file frontend/src/components/AppFooter.test.tsx
    When I run "npm --prefix frontend test -- src/components/AppFooter.test.tsx"
    Then the command exits 0 and its summary line reports no failed or errored test
    And the test titles include "renders the first 7 characters of the commit next to the version"
    And the test titles include "renders only the app name while the version is loading"
    And the test titles include "renders only the app name when the version request fails"
