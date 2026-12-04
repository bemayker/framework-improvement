Feature: BUG-04 Saving a note twice quickly stores it twice
  As a user of the Task Notes app
  I want a quick double submit of the note form to save the note only once
  So that my notes list does not fill up with accidental duplicates

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"
    And the browser network throttling is set to "Slow 3G" so a save stays in flight long enough to submit twice

  Scenario: A double click on the save button stores the note once
    Given the landing page is open
    When I type "Buy milk BUG-04" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" twice in quick succession
    Then the save button identified by "note-submit" is disabled until the save finishes
    And exactly one "POST /api/notes" request is sent
    And "Buy milk BUG-04" is shown once in the notes list identified by "note-list"
    And after a reload "Buy milk BUG-04" is still shown exactly once

  Scenario: The form accepts the next note once the save has finished
    Given the browser network throttling is set to "No throttling"
    And the landing page is open
    And I just saved the note "Walk dog BUG-04"
    When I type "Call mum BUG-04" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then "Call mum BUG-04" is added to the notes list identified by "note-list"
    And the save button identified by "note-submit" is enabled again

  Scenario: Pressing Enter twice quickly stores the note once (edge case)
    Given the landing page is open
    When I type "Read book BUG-04" into the note field identified by "note-input"
    And I press Enter twice in quick succession
    Then exactly one "POST /api/notes" request is sent
    And "Read book BUG-04" is shown once in the notes list identified by "note-list"

  Scenario: The same text can be retried after a failed save (edge case)
    Given the browser network throttling is set to "No throttling"
    And the backend is stopped
    And the landing page is open
    When I type "Retry me BUG-04" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then I see the message identified by "note-form-error" saying the note could not be saved
    And the text "Retry me BUG-04" stays in the note field
    And the save button identified by "note-submit" is enabled again
    When the backend is started again
    And I click the save button identified by "note-submit"
    Then the message identified by "note-form-error" disappears
    And "Retry me BUG-04" is shown once in the notes list identified by "note-list"
