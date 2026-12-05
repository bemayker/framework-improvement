Feature: BUG-04 Saving a note twice quickly stores it once

  Background:
    Given the stack is running and the landing page is open at "http://localhost:5183/"

  Scenario: A quick double submission stores one note
    Given saving is slow
    When I type a unique note in the "note-input" field
    And I double-click the "note-submit" button
    Then exactly one save request is sent to "/api/notes"
    And the note appears once in the "note-list" list
    And after reloading the page the note still appears once

  Scenario: The Save note button is disabled while a save is in progress
    Given saving is slow
    When I type a note in the "note-input" field
    And I click the "note-submit" button once
    Then the "note-submit" button is disabled until the note appears in the "note-list" list

  Scenario: The form accepts a new submission after the save finished
    Given I saved a note and it appears in the "note-list" list
    Then the "note-input" field is empty
    And the "note-submit" button is enabled
    When I save the same text again
    Then the note appears twice in the "note-list" list

  Scenario: A failed save keeps the text and allows a retry
    Given the backend is unavailable
    When I type a note in the "note-input" field and click the "note-submit" button
    Then the "note-form-error" message "The note could not be saved. Please try again." is shown
    And the "note-input" field still holds the typed text
    And the "note-submit" button is enabled

  Scenario: Existing validation is unchanged
    When I click the "note-submit" button with an empty "note-input" field
    Then the "note-form-error" message "Enter a note before saving." is shown
    And no save request is sent to "/api/notes"
    When I type "  Trim check  " in the "note-input" field and click the "note-submit" button
    Then the list shows "Trim check" without the surrounding spaces

  Scenario: The note form unit tests pass
    When I run "npm --prefix frontend test -- src/components/NoteForm.test.tsx"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
