Feature: BUG-04 Saving a note twice quickly stores it once
  As a user of the Task Notes app
  I want a second quick submit of the note form to be ignored while the first save is still in flight
  So that my note is stored and listed exactly once

  Background:
    Given the Task Notes app is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"
    And the browser network is throttled so that a save stays in flight for a few seconds

  Scenario: A double click on save sends one request and stores the note once
    Given the landing page is open
    When I type "BUG-04 double click" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then exactly one "POST /api/notes" request is sent
    And "BUG-04 double click" is shown exactly once in the notes list identified by "note-list"
    And the note field is empty again

  Scenario: A click followed by Enter sends one request (edge case)
    Given the landing page is open
    When I type "BUG-04 click then enter" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    And I press Enter while the note field still has focus
    Then exactly one "POST /api/notes" request is sent
    And "BUG-04 click then enter" is shown exactly once in the notes list identified by "note-list"
    And after reloading the page it is still listed exactly once

  Scenario: The save button is disabled while a save is in flight
    Given the landing page is open
    And the save button identified by "note-submit" is enabled
    When I type "BUG-04 disabled check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" once
    Then while the request is pending the save button identified by "note-submit" is disabled
    And clicking it again adds no request

  Scenario: The save button is enabled again and the next submit is sent after a save succeeds
    Given I saved the note "BUG-04 first" and the request has finished
    Then the save button identified by "note-submit" is enabled
    When I type "BUG-04 second" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then a new "POST /api/notes" request is sent
    And "BUG-04 second" is shown exactly once in the notes list identified by "note-list"

  Scenario: A failed save re-enables the form and keeps the text (edge case)
    Given the landing page is open
    And the browser network is set to offline
    When I type "BUG-04 offline" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then I see the message "The note could not be saved. Please try again."
    And the note field identified by "note-input" still contains "BUG-04 offline"
    And the save button identified by "note-submit" is enabled
    When the browser network is restored and I click the save button identified by "note-submit"
    Then "BUG-04 offline" is shown exactly once in the notes list identified by "note-list"
    And the error message is gone

  Scenario: The component tests for the guard pass
    When I run the tests in "frontend/src/components/NoteForm.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
