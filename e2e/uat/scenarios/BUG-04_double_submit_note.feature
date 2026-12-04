Feature: BUG-04 Saving a note twice quickly stores it once

  Background:
    Given the stack is running and I open "http://localhost:5183/"
    And the "note-form" is visible

  Scenario: A double click on Save note stores the note once
    Given the save request is slow enough to stay in flight
    When I type "Buy milk BUG-04" in "note-input"
    And I double-click "note-submit"
    Then exactly one "POST /api/notes" request is sent
    And after the save finishes exactly one "note-list-item-*" shows "Buy milk BUG-04"
    And after reloading the page it is still listed exactly once

  Scenario: Click followed by Enter stores the note once
    Given the save request is slow enough to stay in flight
    When I type "Walk dog BUG-04" in "note-input"
    And I click "note-submit" and press Enter in "note-input" immediately
    Then exactly one "POST /api/notes" request is sent
    And exactly one "note-list-item-*" shows "Walk dog BUG-04"

  Scenario: The button is disabled while saving and enabled after success
    Given the save request is slow enough to stay in flight
    When I type "Call bank BUG-04" in "note-input"
    And I click "note-submit"
    Then "note-submit" is disabled while the request is pending
    And after the save finishes "note-submit" is enabled again

  Scenario: The button is enabled again after a failed save
    Given the backend is unreachable
    When I type "Offline note BUG-04" in "note-input"
    And I click "note-submit"
    Then the message "The note could not be saved. Please try again." is shown
    And the text "Offline note BUG-04" stays in "note-input"
    And "note-submit" is enabled again

  Scenario: The component tests for the guard pass
    When I run "npm --prefix frontend test -- src/components/NoteForm.test.tsx" from the repository root
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
