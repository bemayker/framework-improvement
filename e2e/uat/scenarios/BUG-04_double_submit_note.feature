Feature: BUG-04 Saving a note twice quickly stores it once

  Background:
    Given the stack is running with the frontend at "http://localhost:5183" and the backend on port 8010
    And I open "http://localhost:5183/"

  Scenario: A second click while the first save is in flight stores the note once
    Given the save request is slow enough to click twice
    When I type "BUG-04 double click check" in the "New note" field
    And I click the "Save note" button (data-testid "note-submit") twice quickly
    Then exactly one "POST /api/notes" request is sent
    And "BUG-04 double click check" appears exactly once in the notes list (data-testid "note-list-item-*")
    And after I reload the page "BUG-04 double click check" is still listed exactly once

  Scenario: Save note is disabled while a save is in flight and enabled afterwards
    Given the save request is slow enough to observe
    When I type "BUG-04 disabled check" in the "New note" field
    And I click the "Save note" button once
    Then the "Save note" button is disabled
    When the save finishes
    Then the "Save note" button is enabled
    And "BUG-04 disabled check" is listed once
    And the "New note" field is empty

  Scenario: A failed save re-enables the button and the retry stores one note
    Given the network is offline
    When I type "BUG-04 retry check" in the "New note" field
    And I click the "Save note" button
    Then the message "The note could not be saved. Please try again." is shown
    And the text "BUG-04 retry check" stays in the "New note" field
    And the "Save note" button is enabled
    When the network is back and I click the "Save note" button
    Then "BUG-04 retry check" is listed exactly once
    And the error message is no longer shown

  Scenario: The unit tests covering the in-flight guard pass
    When I run "npm --prefix frontend test -- src/components/NoteForm.test.tsx" from the repo root
    Then the run reports no failed or errored test
    And the command exits 0
