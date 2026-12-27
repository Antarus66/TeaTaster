# Spec Delta

## MODIFIED Requirements

### Requirement: Recoverable deletion
Owners SHALL reach deleted tastings through a raised circular bottom-right bin named View deleted tastings on history. Owners SHALL be able to move sessions to private trash, restore them and permanently empty their own trash after confirmation. The service SHALL also expire entries after 30 days in trash.

#### Scenario: Access from history
- **WHEN** a member opens the history bin or follows an existing /trash bookmark
- **THEN** a right drawer on history lists only that member’s deleted tastings with an icon-only Restore action on each row and confirmed emptying available for nonempty trash
- **AND** opening the drawer works even with no matching active results
- **WHEN** a restore or purge fails
- **THEN** the failure is reported without falsely removing recoverable items

#### Scenario: Undo deletion
- **WHEN** an owner trashes a session then restores it
- **THEN** the session disappears from active results and returns to matching history results with its original timestamp, observations and wheel

#### Scenario: Cancel emptying
- **WHEN** an owner dismisses the confirmation
- **THEN** the cancelled action deletes nothing and sessions remain recoverable until their independent expiry

#### Scenario: Confirm emptying
- **WHEN** an owner confirms emptying trash
- **THEN** the confirmed trashed sessions and dependent observations are permanently removed while active sessions, teas, wheels and other users' data survive

#### Scenario: Restore races expiry
- **WHEN** an owner restores an entry while scheduled expiration is running
- **THEN** a restore that commits first preserves the session and leaves it private
- **AND** an expiry that commits first produces the usual unavailable result on restore
- **AND** moving a restored tasting to trash starts a new period
