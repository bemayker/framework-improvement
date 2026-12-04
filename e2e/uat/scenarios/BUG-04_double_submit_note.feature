Feature: BUG-04 A double-clicked Save note stores the note once
  As a user of the Task Notes app
  I want a double click on "Save note" to save my note a single time
  So that my list does not fill up with duplicates

  Background:
    Given the Task Notes app stack is running
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"

  Scenario: A double click on Save note stores the note once
    Given the landing page is open
    When I type "Double click check 1" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then exactly one create request "POST /api/notes" is sent
    And "Double click check 1" is shown once in the notes list identified by "note-list"
    And after I reload the page "Double click check 1" is still listed exactly once

  Scenario: A click followed by Enter stores the note once
    Given the landing page is open
    When I type "Enter check 1" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    And I press Enter straight away
    Then exactly one create request "POST /api/notes" is sent
    And "Enter check 1" is shown once in the notes list identified by "note-list"

  Scenario: Save note is disabled while a save is in flight
    Given the landing page is open
    And the network is slowed down so a save takes several seconds
    When I type "Slow save check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" once
    Then the save button identified by "note-submit" is greyed out and not clickable
    And clicking it again sends no second create request
    And once the save finishes "Slow save check" is shown once in the notes list identified by "note-list"

  Scenario: Save note is enabled again after a successful save
    Given the landing page is open
    When I type "Re-enable check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then "Re-enable check" is listed and the note field is empty
    And the save button identified by "note-submit" is fully opaque and clickable
    And I can save "Second note after re-enable" in the same way

  Scenario: A failed save re-enables Save note and keeps the text (edge case)
    Given the landing page is open
    And the backend is unreachable
    When I type "Failing save" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then I see the message "The note could not be saved. Please try again."
    And "Failing save" is still in the note field identified by "note-input"
    And the save button identified by "note-submit" is enabled again
    And once the backend is reachable again, pressing the save button stores "Failing save" once
