## ADDED Requirements

### Requirement: Branded membership invitations
Membership invitations SHALL use the existing approved mail transport and sender. Localized HTML and plain-text messages SHALL identify the plan, gift duration, acceptance deadline and absence of payment or automatic renewal. The HTML SHALL follow the approved tea-terraces design with an image-free fallback.

#### Scenario: Send a gift invitation
- **WHEN** an administrator issues a temporary or lifetime invitation with delivery available
- **THEN** the recipient receives a warm branded message with a working same-origin HTTPS action
- **AND** gift duration begins on acceptance
- **AND** decorative artwork, alt text and escaped personal messages remain readable in supported mail clients

#### Scenario: Delivery unavailable or failed
- **WHEN** sending is disabled or fails
- **THEN** the operation reports unavailable or failed delivery without claiming inbox receipt
- **AND** no access grant is created by sending
- **AND** a committed pending invitation can be explicitly retried without duplicate grants
- **AND** messages, recipients and link secrets do not enter diagnostic evidence

### Requirement: Invitation inbox proof
When acceptance needs additional inbox proof, the service SHALL send a short-lived, attempt-limited code to the invited inbox. Proof SHALL bind the invitation, receiving account and session. Sending MUST respect existing delivery safeguards and rate limits.

#### Scenario: Verify a social account recipient
- **WHEN** the selected account has no verified matching email
- **THEN** a valid inbox code permits confirmation for that account and invitation only
- **AND** expired, exhausted or mismatched proof creates no grant and offers a fresh proof step
