# Account access

## ADDED Requirements

### Requirement: Manual tasting style access
A trusted operator SHALL be able to grant or revoke all three premium tasting styles together for one existing application account. The grant MUST default to off for new and existing accounts, remain independent of provider, membership and administrator role, and confer no additional data access. The public product MUST offer no self-grant, purchase or grant management operation.

#### Scenario: Explicit grant
- **WHEN** an operator grants access twice to the same existing account
- **THEN** the account has one effective unlock covering Brush wakes, Ripple pools and Paper folds across its sessions on their next successful refresh
- **AND** other accounts including administrators without a grant retain the free choices

#### Scenario: Revoke or erase
- **WHEN** an operator revokes an account's access, including a repeated request
- **THEN** its next session read shows free access and no tasting, version, assignment, role or owner identifier changes
- **WHEN** the identity is erased
- **THEN** the grant disappears with that identity and a later account receives no inherited access

#### Scenario: Invalid target and concurrent changes
- **WHEN** a target is missing, invalid or ambiguous, or the update fails
- **THEN** the operation fails without creating an identity or changing any grant
- **WHEN** two valid operations on the same account overlap
- **THEN** they apply in a serial order and the last committed operation determines the complete grant

#### Scenario: No client authority
- **WHEN** a visitor changes a browser preference, query parameter or request field, or presents a stale result belonging to another account
- **THEN** it cannot grant access, unlock a premium choice through the supported interface or change the server's access decision
