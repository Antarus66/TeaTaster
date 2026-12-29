## ADDED Requirements

### Requirement: Inline wheel ordering
The wheel availability page SHALL let an active staff superuser reorder rows within each of Free wheels and Premium wheels. A valid move SHALL save immediately for the installation. Each row SHALL have a leading drag handle showing its visible position in that section or a dash when disabled. The other row controls MUST remain independent.

#### Scenario: Move a wheel to the first position
- **GIVEN** Shino is the default and the free section shows Shino, Tea Room, Cloudy Mountains and Citrus
- **WHEN** an administrator drags the Citrus handle onto the first row and releases
- **THEN** the page shows Citrus, Shino, Tea Room and Cloudy Mountains numbered 1 through 4 without a separate save step
- **AND** reloading the page keeps that order, the same visibility count and Shino as the enabled default

#### Scenario: Move down and cancel a move
- **WHEN** an administrator drags a handle down within its section
- **THEN** the moving row and insertion point are visible and dropping moves it to the indicated position, shifting intervening rows by one
- **WHEN** an administrator cancels with Escape, loses the gesture, drops in another section or releases without changing position
- **THEN** no order, default or visibility change is submitted

#### Scenario: Operate the handles without dragging
- **WHEN** an administrator focuses a handle and uses an arrow key to move one position or taps a handle and then another handle in the same section
- **THEN** the same order is saved as for the equivalent drag, focus follows the moved wheel and the result is announced
- **AND** a move beyond either end of the section has no effect
- **AND** controls and feedback remain usable in English, Ukrainian and Czech on desktop and phone, including with reduced motion

#### Scenario: Hidden rows retain their place
- **WHEN** an administrator disables Ripple pools in fourth place among five premium wheels
- **THEN** the rows show 1, 2, 3, a dash and 4, and Ripple pools stays absent from the picker
- **WHEN** the administrator moves the disabled wheel to the top and enables it again
- **THEN** it appears first, the other premium wheels retain their relative order and the free section stays unchanged

### Requirement: Durable and protected picker order
The catalog SHALL preserve an administrator's order through reseeding, republication and changes of default or visibility. Reordering MUST write only the requested section's order, atomically, under the same access and CSRF protections as availability. It MUST NOT publish a version, change entitlements or modify any tasting.

#### Scenario: Upgrade and publish
- **WHEN** an installation has no saved order
- **THEN** it offers the same sequence as before the upgrade
- **WHEN** setup runs again, an ordered wheel receives a new publication or a new eligible wheel is added
- **THEN** existing wheels retain their relative positions and new entries follow the ordered entries of their section
- **AND** excluded and unpublished choices remain unavailable, including Tea Room in production

#### Scenario: Unauthorized or malformed order
- **WHEN** a guest, member, inactive account or user without both staff and superuser status attempts to read or change the management order
- **THEN** no management data is disclosed and no order changes
- **WHEN** a submission lacks valid CSRF protection or includes a missing, repeated, unknown, excluded, unpublished or wrong-section entry
- **THEN** the whole submission fails and the last saved catalog remains intact

#### Scenario: Concurrent edits and recovery
- **GIVEN** two administrators reviewed the same section
- **WHEN** the first saves a different order and the second submits a move based on the old sequence
- **THEN** the second sees a conflict and the current saved order, and the first change remains intact
- **AND** a concurrent change to another section, availability or the default cannot be lost through a reorder
- **WHEN** a save fails or its result cannot be confirmed
- **THEN** the page reports the problem and lets the administrator recover the saved order without silently retrying or claiming success
