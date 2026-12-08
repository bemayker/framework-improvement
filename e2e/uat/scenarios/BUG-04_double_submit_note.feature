Feature: BUG-04 Double submit of the note form stores one note
  As a user of the Task Notes app
  I want a quick double click on Save note to store my note once
  So that my list never shows the same note twice

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"

  Scenario: A quick double click on Save note stores exactly one note
    Given the landing page is open
    When I type "Double click check 1" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then "Double click check 1" is shown exactly once in the notes list identified by "note-list"
    And exactly one POST request to "/api/notes" was sent
    And "Double click check 1" is still listed exactly once after I reload the page

  Scenario: The button is disabled while saving and a further submit sends nothing
    Given the landing page is open
    And a save is in progress for the note "Slow save check"
    When I look at the save button identified by "note-submit"
    Then it is disabled
    And when I click it again or press Enter in the note field identified by "note-input", no second request is sent
    And once the save finishes, "Slow save check" is shown exactly once in the notes list

  Scenario: The button is usable again after a successful save
    Given the landing page is open
    When I save the note "After success"
    Then the note field identified by "note-input" is empty
    And the save button identified by "note-submit" is enabled
    And I can save a second note "Second note" normally

  Scenario: The button is usable again after a failed save and my text is kept
    Given the landing page is open
    And the backend cannot be reached
    When I save the note "After failure"
    Then I see the message identified by "note-form-error" saying the note could not be saved
    And the note field identified by "note-input" still holds "After failure"
    And the save button identified by "note-submit" is enabled
    And once the backend is reachable again, saving once more stores "After failure" exactly once

  Scenario: A whitespace-only note does not disable the button (edge case)
    Given the landing page is open
    When I type three spaces into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then I see the validation message identified by "note-form-error" telling me to enter a note first
    And the save button identified by "note-submit" is enabled
    And no request was sent to the backend
