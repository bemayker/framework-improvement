Feature: BUG-04 Saving a note twice quickly stores it twice
  As a user of the Task Notes app
  I want a quick double click on "Save note" to save my note only once
  So that my notes list does not fill up with accidental duplicates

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
    And after I reload the page "Double click check 1" is still listed exactly once

  Scenario: The save button is disabled while a save is in flight
    Given the landing page is open
    And the network is throttled so that a save stays in flight for a few seconds
    When I type "Slow save check" into the note field identified by "note-input"
    And I press the save button identified by "note-submit" once
    Then the save button identified by "note-submit" is disabled while the request is pending
    And pressing the save button again sends no second request
    And pressing Enter in the note field sends no second request
    And once the request finishes "Slow save check" is shown exactly once in the notes list identified by "note-list"

  Scenario: The form is usable again after a successful save
    Given the landing page is open
    When I type "After success" into the note field identified by "note-input"
    And I press the save button identified by "note-submit" once
    Then "After success" is shown in the notes list identified by "note-list"
    And the note field is empty again
    And the save button identified by "note-submit" is enabled
    And I can save a second note "Second note" normally

  Scenario: The form is usable again after a failed save and keeps my text
    Given the landing page is open
    And the backend is unreachable
    When I type "After failure" into the note field identified by "note-input"
    And I press the save button identified by "note-submit" once
    Then I see the error message identified by "note-form-error" saying the note could not be saved
    And the note field still holds "After failure"
    And the save button identified by "note-submit" is enabled
    And once the backend is reachable again, pressing the save button stores "After failure" exactly once

  Scenario: A whitespace-only note does not disable the button (edge case)
    Given the landing page is open
    When I type three spaces into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then I see the validation message identified by "note-form-error" telling me to enter a note first
    And the save button identified by "note-submit" is still enabled
    And no request to "/api/notes" was sent
