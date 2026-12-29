# Stored sensory observations

## ADDED Requirements

### Requirement: Descriptor integrity for stored picks
Every pick SHALL reference an existing selectable descriptor and occur at most once per observation group. Storage MUST reject family IDs and missing identities even when a write bypasses the normal submission path. New submissions MUST also satisfy the original pinned wheel's membership and strength rules.

#### Scenario: Write outside the submission service
- **WHEN** a writer attempts to store a family ID, an unknown UUID or a duplicate descriptor in the same group
- **THEN** storage rejects the invalid reference or duplicate
- **AND** a referenced descriptor cannot be deleted while the pick exists

#### Scenario: Reference a different collection
- **WHEN** a valid descriptor is absent from the submitted publication or an intensity is supplied for an ineligible inner choice
- **THEN** submission fails with the existing validation response and stores no part of the tasting
- **AND** changing a live descriptor type cannot make a pinned inner choice eligible

#### Scenario: Save and replay an older draft
- **WHEN** an authorized owner submits a valid draft from before the vocabulary upgrade containing a choice since retired
- **THEN** the service records the exact submitted UUID and intensity in each original group against the pinned version
- **AND** a matching retry returns the original receipt, differing content conflicts and a purged receipt retains its existing replay behavior

#### Scenario: Read a migrated observation
- **WHEN** the owner filters history, opens the result or obtains a portable export, or an authorized public link is read
- **THEN** the original observation IDs, group assignments and optional strengths are unchanged
- **AND** each view retains its previous field allowlist, including the exact pinned labels and colors wherever supplied
