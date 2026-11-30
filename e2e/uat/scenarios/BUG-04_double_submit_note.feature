Feature: BUG-04 Saving a note twice quickly stores it once
  As a user of the Task Notes app
  I want a second submit during a pending save to be ignored
  So that one action never stores the same note twice

  Background:
    Given the Task Notes app is running and open at "http://localhost:5183/"
    And the network is throttled so a save stays in flight long enough to act twice

  Scenario: A double click on Save note stores the note once
    Given I typed "Double click check 1" in the "New note" field
    When I double-click "Save note" quickly
    Then exactly one "POST /api/notes" request is sent
    And "Double click check 1" appears once in the note list
    And after a page reload "Double click check 1" still appears once

  Scenario: A click followed by Enter stores the note once
    Given I typed "Click then Enter check 1" in the "New note" field
    When I click "Save note" and press Enter in the field immediately afterwards
    Then exactly one "POST /api/notes" request is sent
    And "Click then Enter check 1" appears once in the note list

  Scenario: Save note is disabled while a save is in flight
    Given I typed "Disabled state check" in the "New note" field
    When I click "Save note" once
    Then while the request is pending the "Save note" button is disabled and shown faded
    And clicking it again sends no second request
    And when the request completes "Disabled state check" appears once in the note list

  Scenario: Save note is enabled again after a successful save
    Given a save has just completed successfully
    When I look at "Save note"
    Then it is enabled
    And typing "After success check" and clicking "Save note" stores that note

  Scenario: Save note is enabled again after a failed save (edge case)
    Given the network is set to offline
    And I typed "After failure check" in the "New note" field
    When I click "Save note"
    Then the message "The note could not be saved. Please try again." appears
    And the "New note" field still holds "After failure check"
    And "Save note" is enabled again
    When I set the network back to normal and click "Save note"
    Then "After failure check" appears once in the note list
    And the error message disappears
