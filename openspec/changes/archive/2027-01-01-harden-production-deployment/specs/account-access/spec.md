# Spec Delta

## MODIFIED Requirements

### Requirement: Role boundaries
Guests SHALL have access to the tasting screen. Registered users SHALL manage only their own private records. Administrators SHALL have full administrative access including private tastings. Production SHALL require staff admission with multi-factor authentication before reaching the administrative interface and an active staff superuser session for privileged operations.

#### Scenario: Admin boundary
- **WHEN** a guest or ordinary registered user attempts to access administrative data directly
- **THEN** access is denied

#### Scenario: Administrator review
- **WHEN** an administrator opens the administrative interface after satisfying the access requirements for that environment
- **THEN** they can inspect records across accounts and administer the catalog

#### Scenario: Another owner
- **WHEN** a member requests another account's private record
- **THEN** no private data is returned

#### Scenario: Production staff admission
- **WHEN** a request for the administration root, login page or a nested administrative route lacks verified staff admission or the admission service is unavailable
- **THEN** the request cannot reach the application administration interface, even with an existing application session
- **AND** ordinary member login and public tasting access operate independently of staff admission

#### Scenario: Staff sign-in without a separate signing key
- **WHEN** a caller starts the same-origin staff challenge on an admitted deployment without CloudFront signing cookies
- **THEN** the challenge alone grants no administrative access
- **AND** the broker requires an unused attempt and matching proof, verified staff membership, password and authenticator MFA before issuing a staff session
- **AND** rate limits apply to both steps and the private deployment still requires tester access

#### Scenario: Staff admission alone
- **WHEN** an admitted staff member lacks an active staff superuser session
- **THEN** administrative data and management operations remain denied

## ADDED Requirements

### Requirement: Production provider callbacks
Production sign-in SHALL use the canonical HTTPS origin for authorization and token exchange with each enabled provider. Disabled providers MUST reject login and callback requests before token exchange. Completion SHALL retain the existing provider identity, state verification and local return destination restrictions.

#### Scenario: Registered callback
- **WHEN** a visitor signs in through each enabled provider behind the production edge
- **THEN** the callback URL in both steps matches that provider's registered HTTPS address
- **AND** successful login returns to an allowed application destination and repeat login resolves to the same account

#### Scenario: Unsuccessful sign-in
- **WHEN** a callback is cancelled or its state fails verification
- **THEN** the visitor can retry without a new authenticated session or disclosure of callback parameters

### Requirement: Production session transport
Production SHALL send the session and anti-forgery cookies only over secure connections, prevent script access to the session cookie and enforce same-origin anti-forgery checks for browser mutations.

#### Scenario: Session through the production edge
- **WHEN** a member signs in and submits a valid same-origin write over HTTPS
- **THEN** the session and anti-forgery cookies carry Secure, the session cookie carries HttpOnly and the write succeeds
- **AND** signing out invalidates the server session

#### Scenario: Rejected write
- **WHEN** a cookie-authenticated write lacks valid anti-forgery proof or comes from an untrusted origin
- **THEN** the server refuses the mutation and leaves the record intact
