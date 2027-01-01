# Spec Delta

## MODIFIED Requirements

### Requirement: API readiness
The stack SHALL report API readiness only when the database is reachable and migrations are applied. Production readiness SHALL work internally with only the canonical application domain allowed and SHALL be inaccessible through the public edge.

#### Scenario: Unavailable database
- **WHEN** the database goes offline
- **THEN** readiness returns a non-success status until recovery

#### Scenario: Pending migration
- **WHEN** the database is reachable with unapplied migrations
- **THEN** the internal probe returns a non-success status and the gateway stays out of service during startup

#### Scenario: Domain-only deployment
- **WHEN** setup has completed and the only allowed host is the production domain
- **THEN** the internal check returns 200 with a positive readiness result and the gateway can start
- **AND** public requests to the readiness route are denied

### Requirement: Deployment isolation
The base Compose stack SHALL run built application images independently of the source tree. The production entry point SHALL run built images in isolation from development and test settings.

#### Scenario: Deployment
- **WHEN** the base file runs alone and host application sources change
- **THEN** the running application stays unchanged with no source mounts or reload processes

#### Scenario: Production build
- **WHEN** the production configuration is selected in a checkout containing local overrides
- **THEN** the effective stack excludes source mounts, reload processes, mock authentication, the local callback listener and debug API documentation
- **AND** only the trusted edge can reach the gateway from outside the application network

## ADDED Requirements

### Requirement: Production configuration validation
Production startup SHALL require an explicit canonical HTTPS origin, disabled debugging and valid deployment credentials. Invalid input SHALL stop startup before database setup or application traffic.

#### Scenario: Unsafe or incomplete inputs
- **WHEN** debugging is enabled, the origin is missing, wildcard or local, or a required secret is absent, blank or a known development value
- **THEN** startup fails with the offending setting name, omits secret values and leaves persisted data intact

#### Scenario: Valid inputs
- **WHEN** all required production inputs pass validation
- **THEN** initialization can proceed with secure settings and each service receives only the credentials for its duties

### Requirement: Database privilege separation
Production SHALL separate bootstrap, migration and application identities. The runtime identity SHALL have only the data and metadata access needed for normal application operations, with no administrative role, schema ownership, schema modification rights or path to assume a more privileged role.

#### Scenario: Fresh installation
- **WHEN** production initializes an empty database and applies migrations and catalog initialization
- **THEN** readiness, sessions, tasting writes and authorized catalog edits work with the runtime identity
- **AND** that identity cannot create roles, databases or application objects, change schema, modify migration history or gain administrative authority

#### Scenario: Existing data and retries
- **WHEN** an existing installation transitions to dedicated roles and setup is run again after an interruption or a subsequent migration
- **THEN** existing accounts, tastings, links and historical wheels remain usable without duplicate seed records
- **AND** access to current and newly migrated objects meets the same runtime restrictions

#### Scenario: Unsafe grants
- **WHEN** the configured runtime identity has effective administrative or schema modification privileges
- **THEN** production admission fails before application traffic is served

### Requirement: Trusted production ingress
Production SHALL serve the application on one HTTPS origin. It SHALL reject unknown hosts, derive the external scheme and client address only from a trusted path, and keep the database, API and web origins private.

#### Scenario: Canonical origin
- **WHEN** a browser navigates to an application page on the configured host over HTTP
- **THEN** the edge redirects to the canonical HTTPS origin before application handling
- **AND** HTTPS requests reach the intended service without a redirect loop

#### Scenario: Origin and proxy trust
- **WHEN** the requested host is outside the configured domain or a request arrives outside the permitted ingress path
- **THEN** the application is unavailable through that request
- **AND** client-supplied forwarding information cannot change the trusted host, protocol, client identity or administrative admission

#### Scenario: Retired product traffic
- **WHEN** a retired v1 product request reaches the HTTP or HTTPS gateway with or without a trailing slash
- **THEN** it receives a non-cacheable 404 before redirection or forwarding
- **AND** ordinary browser navigation still follows the canonical HTTPS policy

### Requirement: Bounded production traffic
Production SHALL enforce finite, configurable per-client rates and bursts for login, callbacks, public share pages and reads, and costly API operations. Limits SHALL protect these workloads independently of static asset delivery and internal health checks.

#### Scenario: Limit and recovery
- **WHEN** a client exceeds a configured budget
- **THEN** excess requests in that class return HTTP 429 before the protected operation executes
- **AND** other clients and independent classes retain their budgets and normal requests resume as capacity replenishes

#### Scenario: Normal journeys
- **WHEN** visitors sign in, save a tasting and revalidate a public result on focus within their budgets
- **THEN** each operation completes with its existing permissions and response contract

### Requirement: Privacy-preserving security monitoring
Production SHALL report administrator denials, authentication failures, throttling and server errors with a safe event category, outcome and correlation identifier. Diagnostic and monitoring output SHALL exclude secret values, cookies, OAuth parameters, raw bearer URLs and tasting contents.

#### Scenario: Failure on a sensitive route
- **WHEN** a share request fails with a server error
- **THEN** one correlated failure event reaches the monitoring destination without revealing the link or private data in any log, trace or alert

#### Scenario: Access and traffic events
- **WHEN** staff admission is denied, authentication fails or a limit rejects a request
- **THEN** the responsible layer records a distinguishable sanitized event and operators can verify the configured alert path

### Requirement: Production release evidence
The release process SHALL require evidence for the candidate build and configuration covering validated startup, effective database privileges, recovery, readiness, HTTPS, account access, throttling and monitoring before public rollout. Live checks MUST run on production with public access closed and access restricted to authorized testers.

#### Scenario: Incomplete verification
- **WHEN** a required check fails, lacks evidence or pertains to a superseded control configuration
- **THEN** release status is blocked and identifies the outstanding checks without exposing secrets

#### Scenario: Verified candidate
- **WHEN** the local checks and checks on the production candidate pass and any deployment warnings have documented, verified dispositions
- **THEN** the candidate is eligible for operator approval with a recorded rollback procedure
