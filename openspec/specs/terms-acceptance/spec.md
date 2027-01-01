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

#### Scenario: First verified password sign-in
- **WHEN** a person verifies their email, signs in with their password and has no acceptance receipt
- **THEN** the existing first-registration review offers the current terms and an unchecked acceptance control
- **AND** the service requires a valid acceptance before granting member privileges
- **AND** an accepted decision records the same auditable receipt as social registration and preserves the local tasting without saving it automatically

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

### Requirement: Full terms review presentation
The full review SHALL pair a versioned introduction with a single document and action panel. It SHALL preserve the distinction between first registration, mandatory renewal and informational reading.

#### Scenario: Wide layout
- **WHEN** a person opens full review at 1440 × 900
- **THEN** the left side shows the available version, the heading and an explanation of the decision
- **AND** the right panel begins with the compact links Operator, Privacy, Terms of use and Cookies in that order
- **AND** a single wide terrace landscape spans the panel below those links and above the checkbox or Close action, with a clear center and all four edges fading softly into the paper
- **AND** the decorative image has no focus or reading stop and no duplicate beside the heading
- **AND** the page retains its attribution without repeating the four links below the panel

#### Scenario: Phone and document reading
- **WHEN** a person reads in English, Ukrainian or Czech at 390 × 844 or 320 × 568
- **THEN** the introduction stacks above the panel, links and actions wrap in reading order and the full page scrolls vertically without clipping or horizontal overflow
- **WHEN** the person reads and closes a linked document
- **THEN** the reader uses the reviewed language and release, returns focus to the link and preserves the current choice, page and draft without recording acceptance

#### Scenario: Registration and required renewal
- **WHEN** a verified applicant or a member who needs agreement opens a verified review
- **THEN** the single terms checkbox starts unchecked and the primary action stays disabled until checked
- **AND** registration offers Create account and Cancel while renewal offers Accept terms and Continue without accepting
- **WHEN** the person submits
- **THEN** repeat submissions are disabled while the decision is pending and only server confirmation of the reviewed document can complete agreement
- **AND** cancelling registration grants no new privileges and leaves guest work recoverable

#### Scenario: Changed or unavailable review
- **WHEN** the language or reviewed release changes or the service rejects an outdated decision
- **THEN** the matching document appears with the checkbox reset to unchecked and a stale decision cannot be reused
- **WHEN** the document or decision cannot be verified
- **THEN** the page explains the problem and offers recovery without enabling acceptance, inventing a version or losing access to permitted actions

#### Scenario: Informational full review
- **WHEN** an informational release is displayed in full review
- **THEN** the explanation says no agreement is needed and the panel offers Close below the landscape without a checkbox or acceptance action
- **WHEN** the person closes it
- **THEN** their previous work remains available without a new receipt, a persistent Review terms action or a requirement to accept before saving
- **AND** closing this view does not dismiss a separate informational notification

### Requirement: Return to deferred mandatory review
The tasting workspace SHALL omit a persistent Review terms action. Members who defer mandatory review MUST retain local editing, access to account rights, Settings and sign-out, and a way to return to the required decision. Deferral MUST NOT authorize a protected write.

#### Scenario: Defer and resume from Account
- **WHEN** a member chooses Continue without accepting
- **THEN** they can keep tasting locally without a Review terms link, button or reserved row in the workspace
- **AND** the drawer still offers the four documents and Profile still offers Account, Settings and Sign out
- **WHEN** the member opens Account during required renewal
- **THEN** the one-page account details, data access and deletion controls remain available alongside an explicit Review terms action
- **AND** that action returns to the required review without accepting or discarding work

#### Scenario: Save after deferral
- **WHEN** an online member with a known outstanding requirement submits an otherwise valid tasting or explicitly retries a pending save
- **THEN** the mandatory review opens before a new save lock or write and the same draft survives with its edits and any existing locked payload intact
- **WHEN** the member defers again or completes agreement
- **THEN** they can return to the same tasting and no submission runs automatically
- **AND** a separate Save or Retry is required after agreement and a retry preserves the exact original payload

#### Scenario: Current agreement and session changes
- **WHEN** an eligible member has current agreement or only an informational update
- **THEN** saving follows the usual path without a forced agreement or duplicate review prompt
- **WHEN** the account or required release changes
- **THEN** an earlier deferral, review or response cannot satisfy the new decision or expose another owner's work
- **AND** a failed check never counts as agreement or overrides the service's write restrictions
