# tasting-history Specification

## Purpose

Chronological browsing, filters, repeat tasting and trash.

## Requirements

### Requirement: Personal timeline
The signed-in home page SHALL list the owner's active tastings by descending start time, with detail and metadata editing. Filters SHALL support tea name, type, producer, start date range, selected aroma and rating.

#### Scenario: Combined filters
- **WHEN** an owner chooses a date range, tea name and a retired aroma
- **THEN** only matching sessions appear in chronological order, including occurrences in older wheel versions

#### Scenario: No matches
- **WHEN** a filter combination matches nothing
- **THEN** the user can clear filters and recover their timeline

#### Scenario: Metadata correction
- **WHEN** the owner changes the rating from 3 to 5
- **THEN** the updated detail and rating filters reflect the correction

### Requirement: Taste again
Taste again SHALL start an empty draft with the same active tea preselected, a new start time and the latest wheel, respecting the existing draft prompt.

#### Scenario: Fresh session
- **WHEN** an owner chooses Taste again after publication of a new wheel
- **THEN** only the tea carries over and the original session remains intact

#### Scenario: Archived tea
- **WHEN** the referenced tea is archived
- **THEN** the original result remains readable and the action to reuse the archived tea is unavailable

### Requirement: Recoverable deletion
Owners SHALL be able to move sessions to private trash, restore them and permanently empty their own trash after confirmation.

#### Scenario: Undo deletion
- **WHEN** an owner trashes a session then restores it
- **THEN** the session disappears from active results and returns with its original timestamp, observations and wheel

#### Scenario: Cancel emptying
- **WHEN** an owner dismisses the confirmation
- **THEN** all trashed sessions remain recoverable

#### Scenario: Confirm emptying
- **WHEN** an owner confirms emptying trash
- **THEN** the confirmed trashed sessions and dependent observations are permanently removed while active sessions, teas, wheels and other users' data survive
