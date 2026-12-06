Feature: BUG-04 Saving a note twice quickly stores it twice
  As a user of the Task Notes app
  I want a rapid double submit to save my note only once
  So that my notes list never shows accidental duplicates

  Background:
    Given the Task Notes application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"
    And the "Save note" request is slow enough to click twice while it is in flight

  Scenario: A rapid double submit stores and lists one note
    Given the landing page is open
    When I type "Double click check" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then exactly one create request is sent to the backend
    And "Double click check" is shown once in the notes list identified by "note-list"
    And the note field is empty
    And after I reload the page "Double click check" is still listed exactly once

  Scenario: The form accepts the next note once the first save succeeded
    Given the landing page is open
    And I saved "Retry me" successfully
    When I type "Next note" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then "Next note" is shown once in the notes list identified by "note-list"

  Scenario: A failed save re-enables the form so the note can be retried (edge case)
    Given the landing page is open
    And the backend is stopped
    When I type "Retry me" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then I see the message "The note could not be saved. Please try again."
    And the note field still holds "Retry me"
    And the save button identified by "note-submit" is enabled again
    When the backend is started again and I click the save button identified by "note-submit"
    Then one new create request is sent to the backend
    And "Retry me" is shown once in the notes list identified by "note-list"
    And the error message is gone and the note field is empty

  Scenario: A click followed by Enter while the save is in flight sends one request (edge case)
    Given the landing page is open
    When I type "Click then Enter check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" and press Enter while the request is pending
    Then exactly one create request is sent to the backend
    And "Click then Enter check" is shown once in the notes list identified by "note-list"
