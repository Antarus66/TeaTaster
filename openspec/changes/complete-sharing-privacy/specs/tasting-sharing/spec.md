# Spec Delta

## ADDED Requirements

### Requirement: Share delivery safeguards
Public result responses SHALL discourage indexing, prevent cache storage and suppress referrer disclosure. Operational records MUST exclude raw tokens and personal content.

#### Scenario: Public request
- **WHEN** a visitor requests a live, unknown or revoked share path through the gateway
- **THEN** success, unavailability and error responses carry the applicable noindex, no-store and no-referrer protections
- **AND** no gateway, application, redirect or security event log exposes the token

#### Scenario: Reporting duty
- **WHEN** the operator confirms an applicable legal duty to accept electronic reports
- **THEN** the service makes the required reporting route available and verifies receipt and decision handling before release
- **AND** when no duty applies, the service adds no reporting feature

## MODIFIED Requirements

### Requirement: Owner-issued link
A tasting SHALL be private by default. Only the owner SHALL inspect, issue or change note visibility on a non-expiring public read-only URL for an active session. The owner and an explicitly authorized administrator SHALL be able to revoke the current link.

#### Scenario: Repeated request
- **WHEN** the owner requests a link twice for the same tasting
- **THEN** both requests return the same URL while the link remains active, with no change to note visibility

#### Scenario: Unauthorized generation
- **WHEN** a different member attempts to share a private session
- **THEN** the request fails without creating or returning a link

#### Scenario: Private management
- **WHEN** an anonymous visitor or another account attempts to inspect, update or revoke the link using owner controls
- **THEN** the service discloses no management state and makes no change

#### Scenario: Concurrent operations
- **WHEN** two requests issue a link for the same active tasting
- **THEN** there is only one active URL
- **AND** a stale visibility change cannot create a link or alter a replacement

#### Scenario: Administrative withdrawal
- **WHEN** an authorized administrator withdraws an identified current grant
- **THEN** the URL stops working without disclosing or modifying private notes or deleting the tasting
- **AND** a repeated or stale request cannot disable a replacement grant

#### Scenario: Unauthorized withdrawal
- **WHEN** a caller lacks administrative permission and does not own the result
- **THEN** no action occurs and no grant state is disclosed

#### Scenario: Concurrent administrative withdrawal
- **WHEN** a member uses a previously reviewed sharing tag after an administrator withdrew the grant
- **THEN** the conditional update returns 412 and the old bookmark remains unavailable
- **AND** the client requires a new decision before issuing another link
