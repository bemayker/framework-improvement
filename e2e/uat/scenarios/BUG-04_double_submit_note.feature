Feature: BUG-04 Saving a note twice quickly stores it twice
  As a user of the Task Notes app
  I want a quick second click on "Save note" to be ignored while the first save is running
  So that one note I wrote is stored and shown exactly once

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"
    And the network is slowed so that a save takes a few seconds

  Scenario: Clicking save twice quickly stores one note
    Given the landing page is open
    When I type "BUG-04 double click" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit" before the first save has finished
    Then exactly one save request is sent to "/api/notes"
    And "BUG-04 double click" is shown exactly once in the notes list identified by "note-list"
    And after I reload the page "BUG-04 double click" is still shown exactly once

  Scenario: The save button is disabled while a save is in progress
    Given the landing page is open
    And the save button identified by "note-submit" is enabled
    When I type "BUG-04 disabled check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" once
    Then while the save is pending the save button is disabled and dimmed
    And clicking it again sends no further save request

  Scenario: The save button is enabled again after a save finishes
    Given the network is no longer slowed
    When I type "BUG-04 first" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then "BUG-04 first" is shown in the notes list identified by "note-list"
    And the save button is enabled and no longer dimmed
    And a second note "BUG-04 second" can be saved right after

  Scenario: The save button is enabled again after a save fails so the user can retry
    Given the backend is stopped
    When I type "BUG-04 failing" into the note field identified by "note-input"
    And I click the save button identified by "note-submit"
    Then I see the message "The note could not be saved. Please try again." identified by "note-form-error"
    And the note field still reads "BUG-04 failing"
    And the save button is enabled again
    And once the backend is started again, clicking the save button stores "BUG-04 failing" once and clears the message

  Scenario: Pressing Enter twice while a save is pending sends one request (edge case)
    Given the landing page is open
    When I type "BUG-04 enter twice" into the note field identified by "note-input"
    And I press Enter and press Enter again while the first save is still pending
    Then exactly one save request is sent to "/api/notes"
    And "BUG-04 enter twice" is shown exactly once in the notes list identified by "note-list"

  Scenario: An empty note still sends no request (edge case)
    Given the landing page is open
    And the note field identified by "note-input" is empty
    When I click the save button identified by "note-submit"
    Then I see the validation message identified by "note-form-error" telling me to enter a note first
    And no save request is sent to "/api/notes"
    And the save button is enabled
