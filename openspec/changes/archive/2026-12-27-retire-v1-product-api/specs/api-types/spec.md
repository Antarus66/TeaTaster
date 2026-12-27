# Spec Delta

## MODIFIED Requirements

### Requirement: Operation-specific frontend calls
Each frontend REST caller SHALL use its feature's schema-derived types for applicable path, query, header, body and response data. The types MUST reflect the actual method, media type and status. Existing URL encoding, session handling, CSRF, caching, response validation, cancellation and error behavior MUST be preserved.

#### Scenario: Different collection shapes
- **WHEN** the frontend reads tea types, teas, trash and tasting history
- **THEN** tea types use an array, teas and trash use cursor pages, and history uses its own numbered timeline with choices and totals
- **AND** invalid pages, repeated cursors, duplicate IDs and obsolete requests retain their current handling

#### Scenario: Receipt and retry
- **WHEN** a draft is submitted for the first time or retried after uncertain delivery
- **THEN** the submitted data conforms to the creation request and both 201 and 200 receipts are supported
- **AND** retry preserves the pending payload, owner check, draft identifier and acknowledgment rules
- **AND** conflicts cannot clear the draft as a successful save

#### Scenario: Empty success and discarded data
- **WHEN** logout or confirmed purge returns 204
- **THEN** the caller expects no response data and purge still sends its confirmed IDs and entry versions
- **WHEN** a move to trash or restoration returns 200
- **THEN** the caller validates the returned state and ETag, even when the caller discards the state
- **AND** a caller that ignores a successful tea write still distinguishes a documented JSON response from a 204 operation

#### Scenario: Grant mutation
- **WHEN** an owner changes consent or revokes a link
- **THEN** the request requires If-Match with the reviewed ETag, consent changes require a boolean, and revocation expects the returned link state
- **AND** stale validators return 412 and the validated problem cannot trigger a new write
