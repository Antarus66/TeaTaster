## MODIFIED Requirements

### Requirement: First registration
The service SHALL require explicit acceptance of the current terms before completing registration. It MUST verify the decision on the server.

#### Scenario: First successful callback
- **WHEN** a provider verifies a new identity
- **THEN** the registration step shows accessible legal links and one unchecked terms control
- **AND** creation stays unavailable until the person agrees
- **AND** the service preserves guest work without an automatic save

#### Scenario: First verified password sign-in
- **WHEN** a person verifies their email, signs in with their password and has no acceptance receipt
- **THEN** the existing first-registration review offers the current terms and an unchecked acceptance control
- **AND** the service requires a valid acceptance before granting member privileges
- **AND** an accepted decision records the same auditable receipt as social registration and preserves the local tasting without saving it automatically

#### Scenario: Bypass or cancellation
- **WHEN** a pending or unidentified visitor cancels, skips the step or sends an unchecked decision
- **THEN** the visitor gains no new member privileges and no acceptance is recorded
- **AND** legal pages, applicable data requests, logout and guest drafts remain available

#### Scenario: Outdated submission
- **WHEN** the terms change while a person reviews an older mandatory version
- **THEN** the service refuses the old decision, presents the new document and requires a fresh choice
