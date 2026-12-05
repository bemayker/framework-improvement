Feature: BUG-04 Saving a note twice quickly stores it twice
  As a user of the Task Notes app
  I want a double click on "Save note" to save my note once
  So that my note list holds no accidental duplicates

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"

  Scenario: A double click on save stores the note once
    Given the landing page is open
    When I type "Double click check 1" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then exactly one save request is sent to the backend
    And "Double click check 1" is shown exactly once in the notes list identified by "note-list"
    And the note field is empty again

  Scenario: Further submits are ignored while a save is in flight
    Given the landing page is open
    And the network is slowed so that a save stays in flight for a few seconds
    When I type "Slow save check" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then the save button identified by "note-submit" is disabled
    When I click the save button again and press Enter in the note field
    Then no second save request is sent to the backend
    And once the save finishes, "Slow save check" is shown once in the notes list identified by "note-list"

  Scenario: The form accepts the next note after a save settles
    Given the landing page is open
    When I type "First after settle" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then "First after settle" is shown in the notes list identified by "note-list"
    And the save button identified by "note-submit" is enabled
    When I type "Second after settle" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then "Second after settle" is shown once in the notes list identified by "note-list"

  Scenario: A failed save re-enables the button and keeps the text (edge case)
    Given the landing page is open
    And the backend is stopped
    When I type "Save while down" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then I see the message identified by "note-form-error" reading "The note could not be saved. Please try again."
    And the note field still reads "Save while down"
    And the save button identified by "note-submit" is enabled again

  Scenario: A click followed straight away by Enter stores the note once (edge case)
    Given the landing page is open
    When I type "Click then Enter check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" and immediately press Enter
    Then exactly one save request is sent to the backend
    And "Click then Enter check" is shown exactly once in the notes list identified by "note-list"
    And after I reload the page it is still shown exactly once
