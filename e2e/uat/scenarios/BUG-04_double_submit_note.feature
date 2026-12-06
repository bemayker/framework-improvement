Feature: BUG-04 Saving a note twice quickly stores it once
  As a user of the Task Notes app
  I want a quick double submit of the note form to save my note only once
  So that my note list never shows duplicates I did not intend

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"

  Scenario: A double click on Save note stores the note once
    Given the landing page is open
    And the save request is slow, so the first save is still in flight
    When I type "BUG-04 double click check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" twice quickly
    Then exactly one save request was sent to "/api/notes"
    And "BUG-04 double click check" is shown once in the notes list identified by "note-list"
    And after I reload the page it is still shown exactly once

  Scenario: The save button is disabled while a save is in flight
    Given the landing page is open
    And the save request is slow, so the first save is still in flight
    When I type "BUG-04 disabled check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" once
    Then the save button identified by "note-submit" is disabled and greyed out until the save finishes
    And clicking it does nothing

  Scenario: The save button works again after the save settles
    Given the landing page is open
    When I type "BUG-04 success check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then "BUG-04 success check" is shown in the notes list identified by "note-list"
    And the note field is empty again
    And the save button identified by "note-submit" is enabled

  Scenario: A failed save keeps the text and re-enables the button (edge case)
    Given the landing page is open
    And the backend cannot be reached
    When I type "BUG-04 failure check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then I see the error message identified by "note-form-error"
    And the note field still holds "BUG-04 failure check"
    And the save button identified by "note-submit" is enabled
    And once the backend is reachable again, clicking the save button saves the note once

  Scenario: Clicking Save note and pressing Enter straight after stores the note once (edge case)
    Given the landing page is open
    And the save request is slow, so the first save is still in flight
    When I type "BUG-04 click then enter" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" once
    And I press Enter in the note field straight after
    Then exactly one save request was sent to "/api/notes"
    And "BUG-04 click then enter" is shown once in the notes list identified by "note-list"
