# Spec Delta

## ADDED Requirements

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
