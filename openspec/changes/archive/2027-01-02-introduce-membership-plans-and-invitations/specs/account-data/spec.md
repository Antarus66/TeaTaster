## ADDED Requirements

### Requirement: Membership data portability and erasure
Verified owner export SHALL include their membership plans and grant dates under a distinct membership key. Erasure SHALL remove their grants and accepted invitation associations and prevent erased benefits from returning. Other members' grants and shared plans MUST remain intact.

#### Scenario: Export membership history
- **WHEN** an owner with recent proof exports account data
- **THEN** the snapshot includes their active, expired and revoked membership grants
- **AND** it preserves existing tasting-sharing export fields
- **AND** it excludes raw tokens, proof codes, private administrator notes and other recipients

#### Scenario: Erasure races invitation acceptance
- **WHEN** confirmed erasure races acceptance or an administrative grant for the same owner
- **THEN** the result is complete erasure or an intact recoverable account
- **AND** a later login cannot restore erased membership
- **AND** invitations issued by an erased administrator do not expose that actor's personal data
