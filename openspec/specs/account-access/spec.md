# account-access Specification

## Purpose

Django social sign-in, session identity and administrator permissions.

## Requirements

### Requirement: Social identity
The system SHALL support GitHub, Google and Facebook sign-in through the backend and recognize returning provider identities.

#### Scenario: Repeat login
- **WHEN** a visitor completes sign-in twice using the same provider account
- **THEN** both sessions identify the same application user

#### Scenario: Cancelled callback
- **WHEN** the visitor cancels or the provider response fails verification
- **THEN** the app offers retry without establishing a new authenticated session

### Requirement: Session lifecycle
The browser SHALL be able to resolve the current account and sign out of the server session.

#### Scenario: Logout
- **WHEN** the user signs out and refreshes
- **THEN** session lookup reports guest and private API requests are denied

#### Scenario: Untrusted write
- **WHEN** an authenticated browser submits an unsafe cookie-authenticated request without valid anti-forgery proof
- **THEN** the server refuses the mutation

### Requirement: Role boundaries
Guests SHALL have access to the tasting screen. Registered users SHALL manage only their own private records. Administrators SHALL have full administrative access including private tastings.

#### Scenario: Admin boundary
- **WHEN** a guest or ordinary registered user attempts to access administrative data directly
- **THEN** access is denied

#### Scenario: Administrator review
- **WHEN** an administrator opens the administrative interface
- **THEN** they can inspect records across accounts and administer the catalog

#### Scenario: Another owner
- **WHEN** a member requests another account's private record
- **THEN** no private data is returned

### Requirement: Provider sign-in entry points
The application SHALL expose the same Google, Facebook and GitHub actions, in that visual and keyboard order, from the guest sign-in chooser and the current tasting Details footer. Activating an action SHALL start the existing sign-in flow for that provider.

#### Scenario: Choose from the header
- **WHEN** a guest activates Sign in in the header
- **THEN** a paper dialog presents the three provider actions
- **AND** choosing a provider starts that provider's flow and retains the current page as the return destination under the existing return rules

#### Scenario: Choose directly from tasting Details
- **WHEN** a guest with an active tasting activates a provider in Details
- **THEN** that provider's flow starts directly without opening the chooser first
- **AND** the app retains the local draft and returns to the current tasting after successful sign-in
- **AND** the existing ownership and draft-conflict rules apply, with explicit Save required to create a tasting record

#### Scenario: Authentication is temporarily unavailable
- **WHEN** a guest attempts to sign in while offline or the session cannot be prepared
- **THEN** the app explains the problem and offers a retry when session recovery is available
- **AND** the guest's draft remains available for local editing

#### Scenario: Provider declines or the guest cancels
- **WHEN** a provider callback is cancelled or fails
- **THEN** the chooser offers the same ordered providers for retry
- **AND** the guest can dismiss it and continue the draft

### Requirement: Read-only identity resolution
The system SHALL provision one stable application identity per account before authenticated session lookup. GET and HEAD session requests MUST leave accounts and identity records unchanged. Existing owner identifiers and draft bindings SHALL survive upgrade.

#### Scenario: Existing users and concurrent authentication
- **WHEN** an existing installation upgrades and members authenticate through any supported sign-in flow, including concurrent logins
- **THEN** every returning member retains the same identifier, previously unprovisioned accounts receive one identifier and repeated authentication creates no duplicate
- **AND** session lookup preserves role, name, optional image and CSRF behavior

#### Scenario: Session inspection
- **WHEN** a guest or member requests session data or headers repeatedly
- **THEN** no identity is inserted or updated, responses retain cookie variance and no-store, and HEAD sends no body
- **AND** failed or cancelled sign-in never establishes a new authenticated session

#### Scenario: Provisioning invariant fails
- **WHEN** an authenticated lookup encounters an unexpectedly missing identity
- **THEN** the service returns a non-cacheable 503 with no account details, makes no repair on read and the client retains its existing unavailable-session recovery behavior
