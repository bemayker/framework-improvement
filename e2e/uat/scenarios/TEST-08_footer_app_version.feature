Feature: TEST-08 Footer shows the app version
  As a visitor of the Task Notes app
  I want the footer to show the version the backend reports
  So that I know which build I am talking to

  Background:
    Given the stack is running with frontend at "http://localhost:5183" and backend at "http://localhost:8010"
    And backend/pyproject.toml declares the backend version
    And frontend/package.json declares version "0.0.0"

  Scenario: Footer renders the backend version on the landing page
    When I open "http://localhost:5183/"
    Then the footer identified by "app-footer" reads "Task Notes v" followed by the version in backend/pyproject.toml

  Scenario: The version is fetched from the backend at runtime
    Given the backend answers GET /api/version with a version unlike the frontend package version
    When I open "http://localhost:5183/"
    Then the footer shows the backend's version
    And the footer does not show "v0.0.0"
    And a GET request to "/api/version" answered 200 appears in the browser network log

  Scenario: Footer renders without a version while the request is pending
    Given the request to /api/version has not yet resolved
    When I look at the footer
    Then the footer reads exactly "Task Notes"
    And it is not blank

  Scenario: Footer renders without a version when the backend is unreachable (edge case)
    Given the backend is stopped
    When I open "http://localhost:5183/"
    Then the footer reads exactly "Task Notes"
    And it does not contain "unknown", "undefined", "null" or a lone "v"

  Scenario: Component tests cover both the present and the absent version
    When I run the frontend tests in "frontend/src/components/AppFooter.test.tsx" and "frontend/src/api/version.test.ts"
    Then the run passes with no failed or errored test and the command exits 0

  Scenario: The endpoint returns the backend's version
    When I request GET "http://localhost:8010/api/version"
    Then the response is 200 with a body whose "version" is the version in backend/pyproject.toml
    And running "backend/tests/integration/test_version_integration.py" passes with no failed or errored test
