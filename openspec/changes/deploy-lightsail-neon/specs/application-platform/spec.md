# Spec Delta

## ADDED Requirements

### Requirement: Managed production hosting
Tea Taster SHALL support one Lightsail Container Service Small node with 0.5 shared vCPU and 1 GB of memory running the production gateway, frontend and API with an external Neon Free PostgreSQL database. The managed profile MUST preserve existing local and production Compose behavior and application security controls.

#### Scenario: Candidate isolation
- **WHEN** a private candidate starts or replaces a deployment
- **THEN** only authorized testers can reach application routes through the intended HTTPS host and only the gateway receives external service traffic
- **AND** default service URLs, unknown hosts, direct upstream requests and spoofed proxy or staff headers cannot reach protected functionality

#### Scenario: Public traffic
- **WHEN** the verified candidate is open to visitors
- **THEN** the canonical origin preserves secure sessions, CSRF, registered provider callbacks, staff MFA and Django permissions, browser response policies, per-client limits and redacted events
- **AND** public requests cannot access internal readiness, debug endpoints or database administration

#### Scenario: Capacity or spending risk
- **WHEN** observed CPU, memory, errors, database consumption or projected cost threatens the agreed limits
- **THEN** the operator receives measurements and mitigation options without an automatic upgrade or a second billed node

### Requirement: Managed database access
The managed profile SHALL validate a secure external database destination before setup and separate administration, migration, runtime and backup privileges. It MUST preserve existing data and initialization order across interruption and retry.

#### Scenario: Repeatable setup
- **WHEN** an authorized release initializes a fresh database or retries after an interrupted migration
- **THEN** setup runs serially, applies outstanding migrations and reconciles the catalog and permissions before traffic is admitted
- **AND** existing accounts, historical tastings, wheel versions and share links survive without duplicate provisioning

#### Scenario: Unsafe connection or permissions
- **WHEN** the hostname or certificate fails verification, a required credential is missing, or runtime has elevated authority
- **THEN** the affected operation fails closed with a sanitized cause and no fallback to development credentials or weaker transport
- **AND** running application containers cannot obtain bootstrap, migration or backup credentials

### Requirement: Database-independent service liveness
Recurring production Compose and managed application checks SHALL test application availability without database traffic or session creation. Passing liveness MUST never replace private readiness for startup, deployment or recovery.

#### Scenario: Production startup and restart
- **WHEN** an API process starts or restarts
- **THEN** private database readiness must succeed before application traffic is admitted
- **AND** subsequent routine application checks never repeat database readiness on a timer

#### Scenario: Idle service
- **WHEN** the application is idle beyond the provider sleep interval with routine monitoring enabled and no scheduled database work
- **THEN** the database can suspend while service checks continue to pass without waking it
- **AND** a stopped or unresponsive application process causes a failed liveness result without exposing diagnostics

#### Scenario: Cold start
- **WHEN** a legitimate request needs the sleeping database
- **THEN** the database can wake within the configured timeout and normal reads and saves retain their existing response and retry guarantees

#### Scenario: Outage or pending migration
- **WHEN** the database is unreachable or migrations are pending
- **THEN** internal readiness fails and the candidate cannot be admitted even if all application processes are live
- **AND** a successful private readiness result requires restored connectivity and an up-to-date schema

### Requirement: Interactive tasting performance
The production candidate SHALL allow a visitor to select an aroma within 2.5 seconds of navigation at the 75th percentile under five concurrent visits. Mobile and desktop visits MUST meet the limit independently with the database awake and after suspension.

#### Scenario: Concurrent visitors
- **WHEN** five visitors open a new tasting simultaneously through the intended host and select an aroma
- **THEN** elapsed time includes loading, hydration and visible confirmation of the selection
- **AND** each device and database state combination meets the limit across at least 20 visits without timeouts or failed selections
