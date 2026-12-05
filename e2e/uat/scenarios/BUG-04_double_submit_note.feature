Feature: BUG-04 Saving a note twice quickly stores it twice
  As a user of the Task Notes app
  I want a quick double submit of the note form to save my note once
  So that my list never shows a duplicate I did not intend

  # Scope: the guard lives in the note form (client side). A duplicate POST sent
  # outside the form, such as from a script or a retrying client, is not covered.
  # The acceptance criteria were derived from the item title alone.

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"

  Scenario: Two clicks on Save note store one note
    Given the landing page is open
    And the network is slow enough that the first save has not completed when I click again
    When I type "BUG-04 double click check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" twice in quick succession
    Then the save button identified by "note-submit" is disabled until the save completes
    And exactly one create request is sent to the backend
    And "BUG-04 double click check" is shown exactly once in the notes list identified by "note-list"
    And after I reload the page "BUG-04 double click check" is still shown exactly once

  Scenario: A click followed by Enter stores one note
    Given the landing page is open
    And the network is slow enough that the first save has not completed when I press Enter
    When I type "BUG-04 enter check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    And I press Enter in the note field before the save has completed
    Then exactly one create request is sent to the backend
    And "BUG-04 enter check" is shown exactly once in the notes list identified by "note-list"
    And after I reload the page "BUG-04 enter check" is still shown exactly once

  Scenario: The form accepts the next note once a save has completed
    Given the landing page is open
    And I saved the note "BUG-04 first" and the save has completed
    When I type "BUG-04 second" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then "BUG-04 first" and "BUG-04 second" are both shown once in the notes list identified by "note-list"
    And the save button identified by "note-submit" was not left disabled

  Scenario: A failed save releases the form so the user can retry (edge case)
    Given the landing page is open
    And the backend cannot be reached for the create request
    When I type "BUG-04 retry" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then I see the message "The note could not be saved. Please try again." in the element identified by "note-form-error"
    And "BUG-04 retry" stays in the note field identified by "note-input"
    And the save button identified by "note-submit" is enabled
    When the backend can be reached again
    And I click the save button identified by "note-submit"
    Then "BUG-04 retry" is shown exactly once in the notes list identified by "note-list"
    And the message in "note-form-error" is gone
