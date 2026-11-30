Feature: BUG-04 Saving a note twice quickly stores it once
  As a user of the Task Notes app
  I want a double click on Save note to save my note only once
  So that my list does not fill up with accidental duplicates

  Background:
    Given the Task Notes project infrastructure (frontend, backend, database) is set up per docker-compose.yml
    And the application is running at "http://localhost:5183"
    And the landing page shows the note form identified by "note-form" and the notes list identified by "note-list"

  Scenario: A double click on Save note stores the note once (criterion 1)
    Given the landing page is open
    When I type "Double click check 1" into the note field identified by "note-input"
    And I double-click the save button identified by "note-submit"
    Then exactly one "Double click check 1" entry is shown in the notes list identified by "note-list"
    And only one save request was sent to the backend
    And after I reload "http://localhost:5183" exactly one "Double click check 1" entry is still shown

  Scenario: Save note is disabled while a save is in flight (criterion 2)
    Given the landing page is open
    And the network is slow enough that a save takes a few seconds
    When I type "Slow save check" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then the save button identified by "note-submit" is disabled until the save finishes
    And pressing it again while it is disabled sends no second request
    And exactly one "Slow save check" entry is shown once the save finishes

  Scenario: Save note is enabled again after a successful save (criterion 3, success)
    Given the landing page is open
    When I save the note "Success check"
    And the save finishes
    Then the save button identified by "note-submit" is enabled again
    And the note field is empty again

  Scenario: Save note is enabled again after a failed save and the text is kept (criterion 3, failure)
    Given the landing page is open
    And the backend is stopped
    When I type "Failure check" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    Then I see the message "The note could not be saved. Please try again."
    And the note field still holds "Failure check"
    And the save button identified by "note-submit" is enabled again

  Scenario: A second deliberate save of the same text is stored again (criterion 4)
    Given the landing page is open
    And I saved the note "Same text check" and the save finished
    When I save the note "Same text check" again
    Then two "Same text check" entries are shown in the notes list identified by "note-list"
    And two separate save requests were sent to the backend

  Scenario: A click followed by Enter stores the note once (edge case)
    Given the landing page is open
    When I type "Enter check 1" into the note field identified by "note-input"
    And I press the save button identified by "note-submit"
    And I press Enter in the note field straight after
    Then exactly one "Enter check 1" entry is shown in the notes list identified by "note-list"
    And only one save request was sent to the backend
