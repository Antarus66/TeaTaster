# account-data Specification

## Purpose

Enables members to inspect, export and erase their personal account data without exposing another person’s information.

## Requirements

### Requirement: One private account page
The service SHALL expose `/account` to its authenticated owner. It SHALL show, in order, details, data access and deletion on one scrollable page.

#### Scenario: View details
- **WHEN** a member opens Account
- **THEN** the page shows the available name, email, sign-in method and applicable terms version and date
- **AND** missing provider information and missing evidence have explicit empty states
- **AND** a contact route explains access, correction, erasure, portability, restriction and objection requests

#### Scenario: Private access
- **WHEN** a guest, stale session or another account attempts direct access
- **THEN** the service exposes no prior member data, even during loading, failure, back navigation or session changes

#### Scenario: Usability
- **WHEN** a member uses keyboard or touch in English, Ukrainian or Czech on desktop or phone
- **THEN** all controls and long values remain legible and usable without horizontal page scrolling

### Requirement: Portable export
An owner with a recently verified identity SHALL be able to download a machine-readable JSON snapshot. The service MUST exclude credentials, raw links and other accounts.

#### Scenario: Complete snapshot
- **WHEN** an owner requests an export with archived teas, trashed tastings and private notes
- **THEN** the download includes applicable account data, stored teas, tasting observations, notes, grant metadata, preferences and terms receipts
- **AND** empty collections remain valid and local-only drafts stay on the device

#### Scenario: Failure or identity mismatch
- **WHEN** the session lacks recent proof, the owner changes or export fails
- **THEN** the service requires renewed verification or offers retry without presenting a partial export as complete

### Requirement: Account erasure
An explicit, independently confirmed deletion SHALL remove the verified owner’s eligible data and terminate access. It SHALL preserve unrelated owners and catalog history.

#### Scenario: Cancel
- **WHEN** the owner cancels the confirmation
- **THEN** all records, active sessions and sharing grants remain unchanged

#### Scenario: Confirmed deletion
- **WHEN** the owner confirms with valid recent proof and anti-forgery protection
- **THEN** the service invalidates all sessions and links, removes dependent records including archived and trashed rows, and returns to guest state
- **AND** the user can distinguish server erasure from local browser cleanup and any justified limited retention

#### Scenario: Racing save or failed deletion
- **WHEN** a save races erasure or the deletion fails before commit
- **THEN** the result is either complete erasure or an intact account with a recoverable error
- **AND** a later sign-in cannot recover erased data and no other account loses data

#### Scenario: Changed account during confirmation
- **WHEN** a previously offered account deletion is invoked after a session change
- **THEN** the client discards the old action and the service rejects mismatched proof without erasing either account
- **AND** only a newly authorized, confirmed deletion ends with empty 204 and removal of that owner's purge receipts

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
