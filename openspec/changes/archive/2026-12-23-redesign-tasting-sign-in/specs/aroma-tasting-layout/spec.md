# Spec Delta

## ADDED Requirements

### Requirement: Guest tasting Details sign-in footer
The editable guest tasting Details panel SHALL show one local-draft note in its body and a separate, labeled provider action row at its bottom. The footer SHALL follow the provider order and direct behavior defined in account access.

#### Scenario: Wide tasting workspace
- **WHEN** a guest with an active draft opens the editable tasting Details on a wide viewport
- **THEN** the local-draft note is separate from the provider buttons
- **AND** the sign-in footer sits at the bottom of Details, below any decorative wash and reachable when the panel scrolls

#### Scenario: Phone Details disclosure
- **WHEN** a guest with an active draft expands Details at 320 × 568 or 390 × 844
- **THEN** the note and provider row are reachable inside the bounded tasting layout without overlaying the wheel or selections
- **AND** returning to Selections hides these Details actions and preserves the tasting state

#### Scenario: Guest becomes a member
- **WHEN** the current tasting is available to the signed-in member
- **THEN** the existing member editing and Save actions take the place of guest sign-in guidance
- **AND** signing in has created no saved tasting by itself
