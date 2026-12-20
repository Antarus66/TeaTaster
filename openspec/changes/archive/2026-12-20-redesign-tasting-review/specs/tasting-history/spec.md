# Spec Delta

## ADDED Requirements

### Requirement: Owner review actions
Private review SHALL keep Taste again for an active tea, Edit metadata, Share and Move to trash in an accessible owner action area. These controls SHALL remain available independently of the infusion selection.

#### Scenario: Correct a filtered result
- **WHEN** an owner filters to infusion 3 and edits their rating, notes and brewing values
- **THEN** the editor exposes every recorded brewing group, including those outside the filter
- **AND** applying changes updates the review while retaining the filter, original timestamp, wheel, picks and assignments
- **AND** returning to history shows the corrected rating

#### Scenario: Cancel or fail
- **WHEN** a correction fails
- **THEN** the editor retains the entered values and shows an accessible error
- **WHEN** the owner cancels
- **THEN** the saved values remain displayed and the same infusion remains selected

#### Scenario: Retain owner safeguards
- **WHEN** the tea is archived
- **THEN** Taste again is unavailable while sharing, editing and moving to trash remain reachable
- **WHEN** Taste again is invoked on an active tea while another draft exists
- **THEN** the usual draft replacement choice appears before any replacement
- **AND** selecting a review card alone never starts a draft or issues a link
