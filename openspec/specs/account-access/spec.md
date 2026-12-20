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
