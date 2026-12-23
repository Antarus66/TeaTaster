# Spec Delta

## ADDED Requirements

### Requirement: Recover optional aroma intensity
Each committed strength change SHALL persist with its corresponding pick in the local draft. Recovery SHALL preserve the draft's pinned wheel, active and hidden values, ownership and existing error handling. Older drafts SHALL open with their picks intact and any absent intensity unset.

#### Scenario: Offline observation and recovery
- **WHEN** a guest with a loaded wheel goes offline, records Lemon in infusions 1 and 2 at different strengths, disables tracking, sets an independent unnumbered strength and later resumes
- **THEN** the session value returns and enabling tracking restores both numbered strengths, even after a catalog change
- **WHEN** the guest resets the slider to 0 and resumes after the edit has been persisted
- **THEN** the aroma remains selected without that strength, no zero strength is stored and other occurrences keep theirs

#### Scenario: Storage failure and concurrent edits
- **WHEN** local persistence fails while an intensity is being assigned to a new pick
- **THEN** the pick and value remain available together in memory with the existing recovery action
- **AND** a stale tab cannot overwrite a newer draft revision with its own strength change

#### Scenario: Transfer and replacement
- **WHEN** the user signs in and keeps a guest draft over an existing account draft
- **THEN** the retained draft carries exactly its own strengths into the account and they are hidden after sign-out
- **WHEN** the user starts a fresh tasting or chooses Taste again
- **THEN** the new draft contains no previous strengths

#### Scenario: Pending save and older drafts
- **WHEN** a pre-intensity draft is recovered
- **THEN** its selected aromas remain usable without any inferred value or forced prompt
- **WHEN** an unconfirmed submission with or without strengths is resumed
- **THEN** edits stay locked and retry resends exactly the original payload, including any strength values and original omissions
