# Spec Delta

## ADDED Requirements

### Requirement: Provider sign-in entry points
The application SHALL expose the same Google, Facebook and GitHub actions, in that visual and keyboard order, from the guest sign-in chooser and the current tasting Details footer. Activating an action SHALL start the existing sign-in flow for that provider.

#### Scenario: Choose from the header
- **WHEN** a guest activates Sign in in the header
- **THEN** a paper dialog presents the three provider actions
- **AND** choosing a provider starts that provider's flow and retains the current page as the return destination under the existing return rules

#### Scenario: Choose directly from tasting Details
- **WHEN** a guest with an active tasting activates a provider in Details
- **THEN** that provider's flow starts directly without opening the chooser first
- **AND** the app retains the local draft and returns to the current tasting after successful sign-in
- **AND** the existing ownership and draft-conflict rules apply, with explicit Save required to create a tasting record

#### Scenario: Authentication is temporarily unavailable
- **WHEN** a guest attempts to sign in while offline or the session cannot be prepared
- **THEN** the app explains the problem and offers a retry when session recovery is available
- **AND** the guest's draft remains available for local editing

#### Scenario: Provider declines or the guest cancels
- **WHEN** a provider callback is cancelled or fails
- **THEN** the chooser offers the same ordered providers for retry
- **AND** the guest can dismiss it and continue the draft
