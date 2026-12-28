## ADDED Requirements

### Requirement: Dismissible terms notice
The service SHALL distinguish an informational update from mandatory review. Members SHALL be able to read or dismiss an informational update and continue tasting without a new agreement.

#### Scenario: Notice during tasting
- **WHEN** an informational version has no dismissal for the member
- **THEN** a small notice offers the exact terms and a labeled close action while the workspace stays usable
- **AND** reading or closing the reader leaves the notice and draft intact

#### Scenario: Dismiss and return
- **WHEN** the member dismisses the notice and returns on another page, browser, device or language
- **THEN** the service suppresses it for that account and version only
- **AND** retries have the same effect and preserve the original acceptance receipt

#### Scenario: Different account or new version
- **WHEN** another eligible member visits or a later informational version is published
- **THEN** the matching undismissed notice is available independently

#### Scenario: Agreement required
- **WHEN** a person registers, has no receipt or needs to accept new terms
- **THEN** full review still requires an affirmative choice and a dismissal cannot satisfy it

#### Scenario: Failure or outdated request
- **WHEN** the dismissal cannot be saved or targets an outdated version
- **THEN** no other notice or receipt changes and the workspace remains usable
- **AND** a failure can be retried without forcing an agreement
