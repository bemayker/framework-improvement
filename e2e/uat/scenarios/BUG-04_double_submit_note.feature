Feature: BUG-04 Saving a note twice quickly stores it once
  As a user of the Task Notes app
  I want a second quick submit of the same note to be ignored while the first save is running
  So that one note is never stored twice by accident

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"

  Scenario: A double click on Save note while the save is running stores the note once
    Given the landing page is open under a slow network
    When I type "BUG-04 double click check" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then the save button identified by "note-submit" is disabled while the save is running
    And exactly one save request is sent to the backend
    And "BUG-04 double click check" appears once in the notes list identified by "note-list"
    And after a page reload "BUG-04 double click check" is still listed exactly once

  Scenario: The form accepts a retry after a failed save and a new note after a successful save
    Given the landing page is open and the network is offline
    When I type "BUG-04 retry check" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then I see the message identified by "note-form-error" saying the note could not be saved
    And the text stays in the note field and the save button identified by "note-submit" is enabled again
    When the network is back and I press the save button identified by "note-submit" again
    Then "BUG-04 retry check" appears once in the notes list identified by "note-list"
    And the note field is empty and no message identified by "note-form-error" is shown
    When I type "BUG-04 second note" and press the save button identified by "note-submit"
    Then "BUG-04 second note" is listed below "BUG-04 retry check"

  Scenario: Pressing Enter twice quickly stores the note once (edge case)
    Given the landing page is open under a slow network
    When I type "BUG-04 enter key check" into the note field identified by "note-input"
    And I press Enter twice quickly in the field
    Then exactly one save request is sent to the backend
    And "BUG-04 enter key check" appears once in the notes list identified by "note-list"

  Scenario: The component tests for the form pass
    When I run the tests in "frontend/src/components/NoteForm.test.tsx" with "npm --prefix frontend test -- src/components/NoteForm.test.tsx"
    Then the run reports no failed or errored test and the command exits 0
