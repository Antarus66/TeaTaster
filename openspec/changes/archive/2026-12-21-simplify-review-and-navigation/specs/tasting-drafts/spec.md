# Spec Delta

## MODIFIED Requirements

### Requirement: Start from a guest wheel choice
Activating a selectable flavor on guest home SHALL start one local tasting with that choice already selected. The start SHALL use the same draft ownership, current wheel validation, replacement and recovery rules as Start a degustation.

#### Scenario: Exploring before a start
- **WHEN** a guest loads home, inspects a hint, touches a family label or changes language
- **THEN** no draft is created or changed and the tasting clock has not started
- **WHEN** the guest uses Start a degustation with no existing draft
- **THEN** the workspace opens with a new empty draft timed from that action

#### Scenario: Direct first pick
- **WHEN** a guest without a draft clicks, taps or keyboard-activates a leaf in any of the three rings
- **THEN** the app captures the activation time and opens `/new-degustation` with that leaf highlighted and listed exactly once, with tracking off
- **AND** refreshing restores that start time, complete pinned wheel and pick without creating a server record

#### Scenario: Existing work
- **WHEN** a guest activates Lemon on home with an existing draft
- **THEN** dismissing the prompt preserves the draft and Resume opens it without applying Lemon
- **AND** only Discard and start new can replace it with a new draft timed from confirmation and containing Lemon once

#### Scenario: Preview becomes stale
- **WHEN** the catalog changes between preview and start
- **THEN** the selected identity is resolved on the current wheel by stable ID
- **AND** if the leaf has disappeared or the wheel cannot be loaded or validated, the guest sees a recovery action and any existing draft stays intact

#### Scenario: Local persistence fails
- **WHEN** the first pick cannot be written locally
- **THEN** the app reports the failure and offers recovery without silently overwriting stored work or starting a second tasting
