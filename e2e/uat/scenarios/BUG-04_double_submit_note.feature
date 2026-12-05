Feature: BUG-04 Saving a note twice quickly stores it once

  Background:
    Given the stack is running and the landing page is open at http://localhost:5183/
    And the "note-form" is visible

  Scenario: A second submit during an in-flight save sends no second POST (criterion 1)
    Given the first POST /api/notes is held open by a slow network
    When I type a unique note text in "note-input"
    And I double-click "note-submit"
    And the held POST is released
    Then exactly one POST /api/notes was sent
    And the "note-list" shows exactly one item with that text
    And "note-input" is empty

  Scenario: Pressing Enter twice during an in-flight save sends one POST (criterion 1)
    Given the first POST /api/notes is held open by a slow network
    When I type a unique note text in "note-input"
    And I press Enter twice
    And the held POST is released
    Then exactly one POST /api/notes was sent
    And the "note-list" shows exactly one item with that text

  Scenario: Save note is disabled while saving and enabled afterwards (criterion 2)
    Given the first POST /api/notes is held open by a slow network
    When I type a note text and click "note-submit" once
    Then "note-submit" is disabled
    When the held POST is released
    Then the note appears in the "note-list"
    And "note-submit" is enabled

  Scenario: The form is not locked after a failed save (criterion 3)
    Given the backend is stopped
    When I type a note text and click "note-submit"
    Then the message "The note could not be saved. Please try again." is shown
    And "note-input" still holds the typed text
    And "note-submit" is enabled
    When the backend is started again and I click "note-submit"
    Then a new POST /api/notes is sent
    And the note appears once in the "note-list"

  Scenario: Edge case, a second deliberate save of the same text after the first completed is stored as a second note
    Given I saved the note "Buy oat milk" and it appears in the "note-list"
    When I type "Buy oat milk" again and click "note-submit"
    Then the "note-list" shows two items with the text "Buy oat milk"

  Scenario: The automated checks pass
    When I run the tests in frontend/src/components/NoteForm.test.tsx and e2e/tests/BUG-04_double_submit_note.spec.ts
    Then the run reports no failed or errored test and the command exits 0
