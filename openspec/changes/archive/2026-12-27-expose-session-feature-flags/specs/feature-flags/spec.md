# Spec Delta

## Purpose

Deliver release decisions to the correct Tea Taster session while keeping provider credentials and targeting data on the server.

## ADDED Requirements

### Requirement: Optional Optimizely configuration

The API SHALL evaluate release flags locally. Production MUST use only the optional API credential for Optimizely and MUST ignore development datafile settings. Release decisions MUST NOT send user identifiers, impressions or targeting attributes to Optimizely.

#### Scenario: Offline development
- **WHEN** a developer selects the local datafile in debug mode
- **THEN** the API uses that file in preference to a configured key and makes no provider request

#### Scenario: Live configuration
- **WHEN** a worker first evaluates a flag with a configured SDK key
- **THEN** the worker starts one background client to refresh the environment rules without blocking session discovery on the network
- **AND** when no configuration exists the worker skips polling and returns false

### Requirement: Server-side release decisions

When preparing a session, the server SHALL evaluate only explicitly published browser flags using the current application identity or a common guest subject. It MUST keep credentials, rule data, subject attributes and private flags out of browser decisions. Flags MUST NOT grant access or change entitlements.

#### Scenario: Anonymous evaluation
- **WHEN** a guest requests a flag decision
- **THEN** the server uses the same guest subject for all guests without creating an account or a tracking cookie

#### Scenario: Signed-in evaluation
- **WHEN** a member refreshes a session
- **THEN** the server evaluates the published keys using the existing identity UUID without accepting a client-supplied subject or flag list

#### Scenario: Missing configuration or unavailable decision
- **WHEN** the server cannot obtain a decision or has no configuration
- **THEN** it returns false and the session remains usable
- **AND** a failed background refresh may retain the last valid rules

### Requirement: Session-bound browser decisions

The browser SHALL expose only typed boolean decisions through the account interface. It MUST use the accepted session response without independent network requests, browser SDK initialization or persistent flag storage.

#### Scenario: Decision lifecycle
- **WHEN** the current session contains an enabled decision
- **THEN** the corresponding flag is true
- **WHEN** the session is invalidated, a refresh fails, the field is absent or the subject changes
- **THEN** the previous decision cannot enable a flag for the new state
- **AND** a late response from an earlier session cannot overwrite a newer decision

#### Scenario: Public result
- **WHEN** a visitor opens a public tasting link
- **THEN** the page makes no session request for flags and the default decision is false
