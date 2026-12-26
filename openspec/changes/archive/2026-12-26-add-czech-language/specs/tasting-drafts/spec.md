# Spec Delta

## ADDED Requirements

### Requirement: Czech recovery of a pinned draft
The browser SHALL resolve every selected language against the draft's original wheel, including Czech for drafts that predate Czech support. It SHALL offer recovery only for absent languages and preserve all stored names. Recovering translations SHALL leave draft ownership, identity, lifetime, write revision, original wheel, observations and any pending submission unchanged.

#### Scenario: Resume an older draft online
- **WHEN** a taster resumes a bilingual draft and its exact version is reachable
- **THEN** the browser obtains the reviewed Czech names for that version, verifies the match and displays them when Czech is selected
- **AND** a later rename, retirement or reordered current wheel has no effect on that draft
- **AND** a late response for a replaced draft or different owner cannot change the active tasting

#### Scenario: Continue after disconnection
- **WHEN** a loaded tasting has its Czech labels from Start or from a successful lookup and the connection is lost
- **THEN** Czech labels remain available while selecting, removing and assigning aromas or switching among the three languages
- **AND** where browser storage permits, the matching labels remain available on subsequent recovery of the draft

#### Scenario: First recovery without a matching translation
- **WHEN** an older loaded draft has no matching Czech labels and the historical wheel cannot be reached or fails identity checks
- **THEN** the Czech interface keeps the saved English wheel labels usable temporarily, explains the situation in Czech and allows retry for the same version
- **AND** the app never substitutes the latest wheel or a different version's names
- **WHEN** a matching lookup succeeds after reconnection
- **THEN** the labels update together without losing new edits or requiring a restart

#### Scenario: Pending submission
- **WHEN** a taster changes language or receives a translation while a save is awaiting acknowledgement
- **THEN** the original retry payload remains locked and unchanged and no automatic submission occurs
