# Spec Delta

## Purpose

Release checks must detect changes in supported operations and loss of saved tasting data while allowing new, valid wheel editions to ship.

## ADDED Requirements

### Requirement: Complete operation coverage

The release decision SHALL reject missing, duplicate or unverified operations for the reviewed revision. Success on one operation MUST NOT count as evidence for another operation.

#### Scenario: An operation is missing from the release inventory

- **WHEN** a current method and path, including terms notice dismissal, has no reviewed success case or no corresponding release evidence
- **THEN** the check identifies the missing operation and blocks promotion
- **AND** completed terms acceptance cannot substitute for dismissal

#### Scenario: The served contract differs from the reviewed build

- **WHEN** the served schema, tested revision or generated input differs from the reviewed release
- **THEN** the strict check rejects that evidence even if earlier requests passed

### Requirement: Edition-aware recovery

The rehearsal SHALL preserve the identity and content of published versions, including the version a tasting used, across repeated startup, later edits and isolated recovery.

#### Scenario: New default editions exist

- **WHEN** the reviewed baseline includes additional named editions and a later publication changes the current wheel
- **THEN** the archived tasting still uses its original labels and selections through restart and restore
- **AND** the current wheel shows only its expected changes

#### Scenario: Equal totals conceal data loss

- **WHEN** one expected version is missing or replaced, even if the total number of versions is unchanged
- **THEN** the release check fails and withholds recovery evidence

### Requirement: Public result fidelity and privacy

The release journey SHALL verify the complete displayed selection surface of the saved edition, the absence of private notes and the loss of public access after account erasure.

#### Scenario: A guest opens a shared result

- **WHEN** a visitor opens a result whose saved wheel differs from the current edition
- **THEN** the displayed choices and selections match the saved edition
- **AND** no private note appears in the response or page
- **AND** either a missing choice or an unexpected choice fails verification

#### Scenario: The owner erases the account

- **WHEN** the owner completes verified account deletion and the visitor reloads the same result
- **THEN** the result returns HTTP 404 and the page contains neither the title nor any wheel selections
