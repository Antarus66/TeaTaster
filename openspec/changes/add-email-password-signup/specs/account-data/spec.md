## ADDED Requirements

### Requirement: Recent proof for password accounts
Password members SHALL be able to inspect their verified email and sign-in method and obtain recent proof for the existing export and erasure actions by confirming their own password. Proof SHALL be bound to the current account, session and requested purpose.

#### Scenario: Confirm password from Account
- **WHEN** a password member requests export or erasure and fresh proof is required
- **THEN** the account action opens the email sign-in form for password confirmation and returns to Account on success
- **AND** export and erasure retain their existing download and independent deletion confirmation steps

#### Scenario: Password failure or stale proof
- **WHEN** password confirmation fails, the session or account changes, or the proof expires or is replayed for another purpose
- **THEN** the service rejects the attempted action and offers a fresh proof step where applicable
- **AND** no export data or deletion authority is disclosed

#### Scenario: Account details and export
- **WHEN** a password member reviews or exports their own data
- **THEN** account details show the verified email and identify the email-and-password sign-in method
- **AND** exports exclude passwords, password hashes, verification links and reset links
