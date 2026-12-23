# Spec Delta

## ADDED Requirements

### Requirement: Complete personal tea lists across pages
The collection SHALL preserve name and ID ordering across pages. The default list and Save picker SHALL include only active personal teas. The archived drawer SHALL include only archived personal teas.

#### Scenario: More teas than one page
- **WHEN** a member has multiple pages of active and archived teas including equal names
- **THEN** every eligible tea is reachable in its corresponding list and later active teas are selectable for saving

#### Scenario: Interrupted or stale load
- **WHEN** a later page fails or the member changes accounts during traversal
- **THEN** no incomplete list is presented as complete and the previous account's results cannot populate the new account's screen
- **AND** a fresh load can recover the complete current list
