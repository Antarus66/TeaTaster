## ADDED Requirements

### Requirement: Frontend response protections
Production frontend documents SHALL prevent framing, disable MIME sniffing and introduce a report-only content security policy before full enforcement. Security reporting SHALL exclude share tokens, credentials, notes and raw sensitive URLs.

#### Scenario: Effective headers
- **WHEN** a browser receives ordinary, shared or error pages through production ingress
- **THEN** the effective headers include X-Frame-Options DENY, enforced frame-ancestors 'none' and X-Content-Type-Options nosniff without conflicting overrides
- **AND** share pages retain private, no-store and no-referrer, other pages retain same-origin referrer protection and static caching stays intact

#### Scenario: Content policy rollout
- **WHEN** the candidate content policy is first enabled
- **THEN** the wider resource rules run in report-only mode while framing stays blocked
- **AND** enforcement requires evidence that hydration, themed styles, wheel views, allowed images, sign-in and public results work through the intended host without unexplained violations

#### Scenario: Policy regression
- **WHEN** the wider policy must return to report-only mode
- **THEN** framing, MIME, referrer and cache protections remain effective
