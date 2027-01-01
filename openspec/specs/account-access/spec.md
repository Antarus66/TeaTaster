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
- **THEN** a paper dialog presents the available provider actions
- **AND** choosing a provider starts that provider's flow and retains the current page as the return destination under the existing return rules
- **AND** when email sign-in is available, the dialog places the separate email sign-in link after the provider row in visual and keyboard order
- **AND** the email link remains available when the server offers email sign-in and the provider row is empty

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

### Requirement: Manual tasting style access
A trusted operator SHALL be able to grant or revoke all three premium tasting styles together for one existing application account. The grant MUST default to off for new and existing accounts, remain independent of provider, membership and administrator role, and confer no additional data access. The public product MUST offer no self-grant, purchase or grant management operation.

#### Scenario: Explicit grant
- **WHEN** an operator grants access twice to the same existing account
- **THEN** the account has one effective unlock covering Brush wakes, Ripple pools and Paper folds across its sessions on their next successful refresh
- **AND** other accounts including administrators without a grant retain the free choices

#### Scenario: Revoke or erase
- **WHEN** an operator revokes an account's access, including a repeated request
- **THEN** its next session read shows free access and no tasting, version, assignment, role or owner identifier changes
- **WHEN** the identity is erased
- **THEN** the grant disappears with that identity and a later account receives no inherited access

#### Scenario: Invalid target and concurrent changes
- **WHEN** a target is missing, invalid or ambiguous, or the update fails
- **THEN** the operation fails without creating an identity or changing any grant
- **WHEN** two valid operations on the same account overlap
- **THEN** they apply in a serial order and the last committed operation determines the complete grant

#### Scenario: No client authority
- **WHEN** a visitor changes a browser preference, query parameter or request field, or presents a stale result belonging to another account
- **THEN** it cannot grant access, unlock a premium choice through the supported interface or change the server's access decision

### Requirement: Email sign-in pages
When email sign-in is available, the application SHALL provide dedicated email and password sign-in and signup pages using the existing design system. Email SHALL be the login identifier.

#### Scenario: Dedicated pages from the chooser
- **WHEN** a guest activates Sign in with email from the guest chooser
- **THEN** a dedicated page provides labeled email and password fields, password visibility, and links to create an account or reset a password
- **AND** the signup page asks for email and password and links back to sign-in

#### Scenario: Keyboard, phone and localized states
- **WHEN** a visitor opens the chooser, email forms or mail-link pages on desktop or phone in English, Ukrainian or Czech
- **THEN** labels, errors, focus, pending states and actions remain usable by keyboard and touch
- **AND** permanent Storybook examples use the production components, theme and deterministic states

### Requirement: Verified password accounts
Public email signup SHALL require proof of the submitted email address before a password session can start. The service SHALL enforce its password policy and address uniqueness. Public responses to signup and recovery SHALL avoid disclosing whether an address is registered.

#### Scenario: Signup and confirmation
- **WHEN** a guest submits an eligible email and password
- **THEN** signup shows instructions to check email and the service sends confirmation instructions
- **AND** the link opens an explicit confirmation page, whose read alone records no confirmation
- **AND** confirmation allows the person to sign in separately, including from another browser

#### Scenario: Sign-in before confirmation
- **WHEN** a guest submits the correct password for an unverified email while verification is required
- **THEN** the service offers verification guidance without establishing an authenticated session
- **AND** incorrect credentials leave the visitor a guest with a generic error

#### Scenario: Repeated address, retries and social separation
- **WHEN** a guest submits an existing address, changes its case, or retries concurrently
- **THEN** responses preserve account privacy and no second verified password account gains ownership of that address
- **AND** matching an address alone gives no access to an existing social account, private records or staff permissions

#### Scenario: Expired or consumed confirmation
- **WHEN** a guest opens or submits an invalid, expired or consumed confirmation link
- **THEN** the service preserves account and session state and the page offers a route to request fresh confirmation instructions

#### Scenario: Return after verified sign-in
- **WHEN** a guest completes password sign-in from an eligible return destination
- **THEN** the existing terms and draft binding rules apply before private work can resume
- **AND** an unsafe or missing destination uses the normal fallback and restoring a local draft creates no tasting record

### Requirement: Password recovery
The service SHALL offer email-based password recovery with a limited-life reset link, generic request feedback and the current password policy.

#### Scenario: Reset request and completion
- **WHEN** someone requests a reset link for an eligible password account
- **THEN** the public acknowledgement is the same as for an unknown address and an eligible recipient receives reset instructions
- **AND** the link opens a dedicated password page, and completing a valid reset returns the person to sign-in without starting a session

#### Scenario: Invalid reset and previous access
- **WHEN** a reset key is invalid, expired or has already been used
- **THEN** the page offers a new request and the account password does not change
- **WHEN** a valid reset succeeds
- **THEN** the old password and prior password sessions or recent password proofs can no longer be used

### Requirement: Email delivery availability
The service SHALL enable public email signup and mail-based recovery only with configured production delivery. An unavailable mail service SHALL preserve the verification requirement.

#### Scenario: Local development without SMTP
- **WHEN** a developer tests signup, verification and recovery using local test delivery
- **THEN** the developer can follow generated links without a remote mail provider
- **AND** local test delivery and verification options cannot enable an unverified public account

#### Scenario: Delivery disabled or failing
- **WHEN** production delivery is unconfigured or unavailable
- **THEN** signup and reset offer an unavailable or retry state and a failed send never grants membership
- **AND** confirmed password members can still sign in while the password sign-in capability is enabled
