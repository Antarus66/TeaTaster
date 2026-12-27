# Spec Delta

## MODIFIED Requirements

### Requirement: Optional feature flag provider

The API SHALL use OpenFeature for provider-independent boolean decisions and a LaunchDarkly server provider for configured environments. Production MUST accept only the optional API credential for the provider and ignore development file settings. The API MUST evaluate locally and disable delivery of user identifiers, impressions and targeting attributes to the provider.

#### Scenario: Offline development
- **WHEN** a developer selects the local file in debug mode
- **THEN** the API uses that file in preference to a configured key and makes no provider request

#### Scenario: Live configuration
- **WHEN** a worker first evaluates a flag with a configured server SDK key
- **THEN** the worker starts one background client to refresh the environment rules without blocking session discovery on the network
- **AND** when no configuration exists the worker skips provider startup and returns false

## RENAMED Requirements

- FROM: `### Requirement: Optional Optimizely configuration`
- TO: `### Requirement: Optional feature flag provider`

## ADDED Requirements

### Requirement: Shared flag constants

The system SHALL keep the published flag keys in one constants file and derive the browser constants from the session contract. Replacing the provider MUST preserve the keys and the account interface.

#### Scenario: Adding a flag
- **WHEN** an engineer publishes a boolean key in the server allowlist and regenerates the API outputs
- **THEN** the session and generated frontend constants include that key and exclude private keys
- **AND** the API freshness check rejects missing or stale constants
