Feature: BUG-04 Saving a note twice quickly stores it once
  As a user of the Task Notes app
  I want a second quick submit of the note form to be ignored while the first save is still running
  So that one note I wrote is stored and listed once

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"
    And the browser network is throttled so a save stays in flight for a moment

  Scenario: A second submit while the first save is in flight sends no second request
    Given the landing page is open
    When I type "Buy milk twice-check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" twice in quick succession
    Then exactly one POST request to "/api/notes" is sent
    And "Buy milk twice-check" is shown once in the notes list identified by "note-list"
    And after I reload the page "Buy milk twice-check" is still shown once in the notes list

  Scenario: Pressing Enter twice while the first save is in flight sends no second request
    Given the landing page is open
    When I type "Enter twice-check" into the note field identified by "note-input"
    And I press Enter twice in quick succession
    Then exactly one POST request to "/api/notes" is sent
    And "Enter twice-check" is shown once in the notes list identified by "note-list"

  Scenario: The save button is disabled while a save is in flight and enabled after it succeeds
    Given the landing page is open
    When I type "Disable check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" once
    Then the save button identified by "note-submit" is disabled while the request is pending
    And once the save has finished the save button identified by "note-submit" is enabled again
    And "Disable check" is shown in the notes list identified by "note-list"

  Scenario: A failed save re-enables the button and the retry stores the note once (edge case)
    Given the landing page is open
    And the network is set to offline
    When I type "Offline check" into the note field identified by "note-input"
    And I click the save button identified by "note-submit" once
    Then I see the message identified by "note-form-error" saying the note could not be saved
    And the note field identified by "note-input" still holds "Offline check"
    And the save button identified by "note-submit" is enabled again
    When I set the network back to online and click the save button identified by "note-submit" once
    Then exactly one POST request to "/api/notes" is sent for the retry
    And the message identified by "note-form-error" is gone
    And "Offline check" is shown once in the notes list identified by "note-list"
