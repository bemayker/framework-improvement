Feature: BUG-04 Saving a note twice quickly stores it once

  Background:
    Given the app stack is running and the landing page is open at "/"
    And the "note-form" is visible

  Scenario: A double click on Save note stores the note once
    When I type "Double click check 1" into "note-input"
    And I double-click "note-submit" while the save is in flight
    Then exactly one POST to "/api/notes" is sent
    And "Double click check 1" appears once in "note-list"
    And "note-input" is empty

  Scenario: Save note is disabled while a save is in flight
    When I type "Disabled check 2" into "note-input"
    And I click "note-submit" once and the save is still in flight
    Then "note-submit" is disabled
    And pressing Enter in "note-input" sends no further request

  Scenario: Save note is enabled again after the save succeeds
    When I type "Re-enable check 3a" into "note-input"
    And I click "note-submit" and the save succeeds
    Then "note-submit" is enabled
    And "Re-enable check 3a" appears once in "note-list"

  Scenario: Save note is enabled again after the save fails and the next submit is accepted
    Given the network is offline
    When I type "Re-enable check 3b" into "note-input"
    And I click "note-submit"
    Then the message "The note could not be saved. Please try again." is shown
    And "note-submit" is enabled
    And "note-input" still contains "Re-enable check 3b"
    When the network is back online
    And I click "note-submit"
    Then "Re-enable check 3b" appears once in "note-list"

  Scenario: Edge case, a click followed by Enter while the save is in flight stores the note once
    When I type "Click then Enter check" into "note-input"
    And I click "note-submit" and then press Enter in "note-input" while the save is in flight
    Then exactly one POST to "/api/notes" is sent
    And "Click then Enter check" appears once in "note-list"

  Scenario: The component tests for the in-flight guard pass
    When I run "npm --prefix frontend test -- src/components/NoteForm.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
