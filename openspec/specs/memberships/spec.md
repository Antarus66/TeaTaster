# memberships Specification

## Purpose

Manage configurable membership plans, accountable access grants and invitations that recipients can attach to their own accounts.

## Requirements

### Requirement: Configurable membership plans
Administrators SHALL inspect, create, rename and configure plans and supported boolean benefits through the website. Migrations SHALL support the same assignments. Stable plan identity MUST survive name changes. The initial plans SHALL be Free, Tea Lover and Tea Master.

#### Scenario: Configure benefits
- **WHEN** an administrator saves a valid feature-by-plan matrix
- **THEN** the changes apply atomically to current and future members of those plans
- **AND** unsupported feature keys and malformed assignments are rejected without writes

#### Scenario: Initial tiers and later extension
- **WHEN** the feature is first installed
- **THEN** Free is the fallback and both higher plans include premium wheels
- **AND** adding another plan needs no feature authorization changes
- **AND** illustrative future features are not enabled or advertised as implemented

#### Scenario: Plan availability and concurrent edits
- **WHEN** a referenced non-Free plan is disabled
- **THEN** existing grants remain effective but new grants and invitation acceptance are rejected
- **WHEN** a stale matrix save or referenced-plan deletion is attempted
- **THEN** the service rejects it without losing existing assignments
- **AND** the fallback Free plan cannot be deleted or disabled

### Requirement: Effective membership
The service SHALL resolve the highest-priority active plan from unrevoked grants. A grant SHALL be active from its start inclusive to its end exclusive. An absent end SHALL mean lifetime. Without an active grant, the service SHALL resolve Free. Only the resolved plan SHALL supply benefits.

#### Scenario: Temporary upgrade over a lifetime gift
- **GIVEN** a member holds lifetime Lover and a temporary higher Master grant
- **WHEN** Master expires
- **THEN** access returns to Lover without removing either history record
- **AND** membership reads perform no expiration writes

#### Scenario: Continuous grants and access policy
- **WHEN** multiple grants cover the same selected plan continuously
- **THEN** the displayed end covers that continuous interval, or lifetime when applicable
- **AND** backend premium admission uses the same resolved benefit as the session
- **AND** release flags, catalog eligibility, authorization and terms retain their independent checks

### Requirement: Reviewable grants
An active staff superuser SHALL grant a plan to an account for a period or lifetime. The service SHALL preserve grant dates, actor and revocation history. Corrections SHALL revoke and replace the grant atomically. Invalid intervals and unauthorized writes MUST fail without partial changes.

#### Scenario: Grant and revise
- **WHEN** an administrator issues a lifetime grant and later replaces it with another plan
- **THEN** history identifies both records and the correction actor
- **AND** repeating the original operation does not create another grant
- **AND** a stale correction fails without changing access

#### Scenario: Review many grants
- **WHEN** the administrator opens Grants
- **THEN** a searchable paginated table shows member, plan, access end, status and permitted actions
- **AND** expired and revoked records remain reviewable while the owner account exists
- **AND** ordinary members and guests cannot inspect administrative records

### Requirement: Invitation lifecycle
An administrator SHALL invite an email recipient to a plan for a specified number of calendar months or lifetime. Invitations SHALL expire independently of access duration. Access SHALL begin on explicit acceptance. Inspection MUST be read-only.

#### Scenario: Accept with a new or existing account
- **WHEN** a recipient opens a valid invitation and registers or signs in
- **THEN** the invitation survives authentication and shows the receiving account for confirmation
- **AND** acceptance requires matching verified inbox evidence or invitation-bound proof sent to the invited inbox
- **AND** acceptance atomically creates one grant and consumes the invitation

#### Scenario: Retries and account changes
- **WHEN** the same account retries a successful acceptance
- **THEN** it receives the original result without another grant
- **WHEN** a different account replays the invitation or account-bound proof
- **THEN** it receives no grant or private recipient information

#### Scenario: Invalid invitation and resend
- **WHEN** an invitation is expired, revoked or invalid
- **THEN** acceptance creates no access and offers an understandable recovery state
- **WHEN** an administrator explicitly resends an unaccepted invitation
- **THEN** the earlier link becomes unusable
- **AND** scanner visits and repeated inspection never consume the invitation

### Requirement: Private membership presentation
The existing Profile SHALL show the selected B membership card with the effective plan, included benefits and expiration or lifetime. It SHALL explain fallback after a temporary plan ends. Account changes and failed refreshes MUST NOT display another account's membership or authorize access.

#### Scenario: Inspect membership and refresh
- **WHEN** a member opens Profile on desktop or phone
- **THEN** the card follows approved B with the existing tea illustration and theme
- **AND** plan changes, expiration and tab refocus refresh the displayed membership
- **AND** English, Ukrainian and Czech labels and long values remain usable

### Requirement: Preserve existing premium access
Existing granted accounts SHALL migrate to lifetime Lover access. The legacy command SHALL retain grant and revoke behavior through the new policy. The public premium decision MUST remain compatible. Saved premium reviews and exact tasting retries SHALL remain usable after access ends.

#### Scenario: Populated upgrade
- **WHEN** an existing database with granted and ungranted accounts is upgraded
- **THEN** granted accounts receive one lifetime Lover grant and other accounts resolve Free
- **AND** no account gains staff authority or duplicate identity
- **AND** revoked access prevents new premium saves without blocking historical private review
