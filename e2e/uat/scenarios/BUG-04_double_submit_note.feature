Feature: BUG-04 Saving a note twice quickly stores it twice
  As a user of the Task Notes app
  I want a second submit while my note is still being saved to be ignored
  So that each note is stored and shown once

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is running
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"

  Scenario: A double click on Save note stores the note once
    Given the landing page is open
    And the browser network is throttled so that a save stays in flight
    When I type "Buy milk" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then the save button identified by "note-submit" is disabled while the save is pending
    And exactly one "POST /api/notes" request is sent
    And "Buy milk" is shown once in the notes list identified by "note-list"
    And after I reload the page "Buy milk" is still listed once

  Scenario: A click followed by Enter stores the note once
    Given the landing page is open
    And the browser network is throttled so that a save stays in flight
    When I type "Call mum" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" and immediately press Enter
    Then exactly one "POST /api/notes" request is sent
    And "Call mum" is shown once in the notes list identified by "note-list"

  Scenario: The form accepts the next note after a save has finished
    Given the note "Walk dog" was just saved and shown in the notes list identified by "note-list"
    When I type "Feed cat" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then "Feed cat" is shown in the notes list below "Walk dog"
    And the save button identified by "note-submit" is enabled

  Scenario: The same text can be retried after a failed save
    Given the backend is unreachable
    When I type "Pay rent" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then I see the message "The note could not be saved. Please try again." identified by "note-form-error"
    And the note field still holds "Pay rent"
    And the save button identified by "note-submit" is enabled
    When the backend is reachable again
    And I press the save button identified by "note-submit"
    Then "Pay rent" is shown once in the notes list identified by "note-list"
    And the error message is gone

  Scenario: An empty submit never locks the form (edge case)
    Given the landing page is open
    And the note field identified by "note-input" is empty
    When I press the save button identified by "note-submit"
    Then I see the validation message "Enter a note before saving." identified by "note-form-error"
    And the save button identified by "note-submit" is enabled
    And no request to "/api/notes" is sent

  Scenario: The frontend test suite passes
    When I run "npm --prefix frontend test" from the repository root
    Then the run passes, with no failed or errored test, and the command exits 0
    And "frontend/src/components/NoteForm.test.tsx" is among the files run
