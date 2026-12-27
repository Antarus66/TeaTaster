# Spec Delta

## ADDED Requirements

### Requirement: Minimal production provider access
Each enabled sign-in provider SHALL use its approved application identity and HTTPS callback. The service SHALL limit permission requests and retained fields to verified needs.

#### Scenario: Production callback
- **WHEN** Google, Facebook or GitHub completes an authorized production login
- **THEN** the registered HTTPS address matches the request and token exchange
- **AND** the existing account mapping, safe return destination and explicit guest-save behavior remain intact

#### Scenario: Unsafe provider configuration
- **WHEN** a required credential is missing or a production callback uses a development adapter, untrusted origin or unapproved permission
- **THEN** preflight fails before the provider flow can receive public traffic
- **AND** the diagnostic contains no credentials, codes or personal data

#### Scenario: Identity confirmation
- **WHEN** a signed-in member verifies identity again for export or deletion
- **THEN** only a successful return for the same provider identity refreshes the proof
- **AND** a cancellation or different identity grants no access to the first account or its data

#### Scenario: Discovery and sign-out
- **WHEN** a provider login completes and the member follows the offered sign-out action with valid CSRF
- **THEN** DELETE on the v2 session returns an empty 204 and fresh discovery reports a guest
- **AND** session reads never create identity or repair an incomplete account

### Requirement: Provider data removal
The service SHALL expose the deletion information required by each enabled provider. It MUST validate any mandatory deletion request before acting.

#### Scenario: Instructions suffice
- **WHEN** the provider accepts a deletion instructions URL
- **THEN** the URL opens without authentication and describes the same verified request and removal process

#### Scenario: Required callback
- **WHEN** a provider requires a machine callback
- **THEN** only a verified, correctly scoped request can initiate the applicable provider removal
- **AND** forged, replayed and mismatched requests cannot erase other data or disclose an account

#### Scenario: End of access
- **WHEN** a member deletes an account through the verified service
- **THEN** old sessions, stored provider credentials and associations lose access
- **AND** a new login cannot recover the erased records
