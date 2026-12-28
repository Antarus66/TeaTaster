# terms-acceptance Specification

## Purpose

Records the exact terms a person accepts and separates contractual agreement from optional processing choices.

## Requirements

### Requirement: First registration
The service SHALL require explicit acceptance of the current terms before completing registration. It MUST verify the decision on the server.

#### Scenario: First successful callback
- **WHEN** a provider verifies a new identity
- **THEN** the registration step shows accessible legal links and one unchecked terms control
- **AND** creation stays unavailable until the person agrees
- **AND** the service preserves guest work without an automatic save

#### Scenario: Bypass or cancellation
- **WHEN** a pending or unidentified visitor cancels, skips the step or sends an unchecked decision
- **THEN** the visitor gains no new member privileges and no acceptance is recorded
- **AND** legal pages, applicable data requests, logout and guest drafts remain available

#### Scenario: Outdated submission
- **WHEN** the terms change while a person reviews an older mandatory version
- **THEN** the service refuses the old decision, presents the new document and requires a fresh choice

### Requirement: Auditable acceptance
Each successful acceptance SHALL bind the verified account, document type, language, version, exact content digest and server timestamp. Replays MUST preserve the original acceptance.

#### Scenario: Retry and language change
- **WHEN** the same account retries an accepted submission and later switches the interface language
- **THEN** there is one receipt for that acceptance and its original language and date remain available

#### Scenario: Returning members
- **WHEN** an existing account has no prior receipt or a new agreement is required
- **THEN** the service explains the applicable change and requests a fresh affirmative decision
- **AND** refusal leaves the person able to access data rights and exit

#### Scenario: Informational change
- **WHEN** the operator publishes a material notice without requiring new agreement
- **THEN** members can read the change and previous versions without a fabricated acceptance or repeated registration

#### Scenario: Reviewed release changes
- **WHEN** a pending registrant or member submits acceptance after the reviewed release changes
- **THEN** the v2 terms action returns 409 without a new receipt and the client requests a fresh decision
- **AND** reading the terms or refreshing session controls cannot record consent

### Requirement: Independent choices
The system SHALL keep privacy information, terms acceptance, optional processing and any future payment authorization separate.

#### Scenario: Only terms accepted
- **WHEN** a new member accepts the terms
- **THEN** no optional consent, tracking, marketing subscription or purchase results
- **AND** a returning member with valid evidence resumes the requested destination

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
