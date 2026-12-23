# Spec Delta

## ADDED Requirements

### Requirement: Private API cache policy
The service SHALL include both `private` and `no-store` in Cache-Control on successes and errors for personal tea, tasting and trash routes, including nested operations. It SHALL preserve cookie variance where present and existing protections on sessions and public shares.

#### Scenario: Private responses
- **WHEN** a member lists teas, reads their timeline or a tasting detail, opens trash or changes a personal record
- **THEN** every response includes both directives, even for an empty list or a bodyless success

#### Scenario: Rejected access
- **WHEN** an anonymous, unauthorized or invalid request to a personal route produces an application error response
- **THEN** the same cache directives apply without disclosing another account's data

#### Scenario: Existing cache boundaries
- **WHEN** a visitor reads a public tasting, checks a session or loads a static asset
- **THEN** the share and session retain their no-store protections and static asset caching is unchanged

### Requirement: Bounded private list responses
GET requests to `/api/v1/teas/` and `/api/v1/trash/` SHALL return an object containing a `results` array of at most 100 records and a `next` cursor string or null. Each page SHALL enforce current authorization and filters. The development OpenAPI contract SHALL describe both pages and purge limits.

#### Scenario: Traversal
- **WHEN** a client starts without a cursor and supplies each returned cursor on the same unchanged list
- **THEN** each eligible record appears exactly once in deterministic order and the last page has null next

#### Scenario: Invalid continuation
- **WHEN** a client supplies a malformed cursor or one for another owner, route or filter
- **THEN** the API returns 400 without records or an unbounded fallback
