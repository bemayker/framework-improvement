Feature: BUG-04 Saving a note twice quickly stores it twice
  As a user of the Task Notes app
  I want a quick double submission of the note form to save my note only once
  So that my list does not fill up with accidental duplicates

  Background:
    Given the Task Notes application (frontend, backend, database) is running
    And the application is reachable at "http://localhost:5183"
    And the landing page shows the note field identified by "note-input", the save button identified by "note-submit" and the notes list identified by "note-list"

  Scenario: Double-clicking Save note stores the note once
    Given the landing page is open
    When I type "BUG-04 double click check" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then exactly one save request is sent to "/api/notes"
    And "BUG-04 double click check" appears once in the notes list identified by "note-list"
    And after I reload the page "BUG-04 double click check" is still listed once

  Scenario: The Save note button is disabled while a save is in flight
    Given the landing page is open
    And saving a note takes several seconds
    When I type "BUG-04 slow save" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" once
    Then the save button identified by "note-submit" is disabled while the request is pending
    And further clicks on it send no additional request
    And once the request finishes the note is listed once
    And the save button identified by "note-submit" is enabled again

  Scenario: The Save note button works again after a failed save
    Given the landing page is open
    And the browser is offline
    When I type "BUG-04 retry check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then I see the message "The note could not be saved. Please try again."
    And the save button identified by "note-submit" is enabled again
    And the text "BUG-04 retry check" is still in the note field
    When the browser is back online and I click the save button identified by "note-submit"
    Then one new save request is sent and "BUG-04 retry check" appears once in the notes list

  Scenario: Pressing Enter twice stores the note once (edge case)
    Given the landing page is open
    When I type "BUG-04 enter twice check" into the note field identified by "note-input"
    And I press Enter twice in quick succession
    Then exactly one save request is sent to "/api/notes"
    And "BUG-04 enter twice check" appears once in the notes list identified by "note-list"

  Scenario: The component tests for the guard pass
    When I run "npm --prefix frontend test -- src/components/NoteForm.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
