# API resources

## MODIFIED Requirements

### Requirement: Current session
GET `session/` SHALL return the current user or null with CSRF bootstrap data without provisioning an identity. Each authenticated user object MUST include a required boolean `premium_styles` reflecting that account’s current grant. Authenticated DELETE SHALL end only the current session with CSRF protection. This change MUST preserve the provider sign-in and callback contracts.

#### Scenario: Session lifecycle
- **WHEN** a guest reads the session, signs in through a configured provider and reads again
- **THEN** the user changes from null to the existing owner identity with the correct role
- **WHEN** the owner deletes the session with valid proof
- **THEN** the response is empty 204, a new read is anonymous and subsequent private reads are denied

#### Scenario: Missing CSRF
- **WHEN** an authenticated client requests logout without valid CSRF proof
- **THEN** the response is 403 and the session is still usable

#### Scenario: Explicit style eligibility
- **WHEN** an authenticated account requests GET `/api/v2/session/` as plain JSON or as the negotiated Tea Taster representation
- **THEN** the service returns 200 with the same boolean in `user.premium_styles` or `data.user.premium_styles` respectively
- **AND** false is explicit for an ungranted or revoked account and true requires the single grant regardless of role
- **AND** existing identity, role, CSRF, private no-store caching and discovery controls retain their meanings

#### Scenario: Guest, errors and private boundaries
- **WHEN** a guest reads the session
- **THEN** user remains null and there is no separate grant property
- **WHEN** session lookup encounters a missing provisioned identity or an unsupported representation
- **THEN** the existing 503 or 406 response applies respectively without creating an identity or disclosing a grant
- **WHEN** GET or HEAD is repeated or a public tasting is fetched
- **THEN** no grant is written and no style eligibility appears on any public result
